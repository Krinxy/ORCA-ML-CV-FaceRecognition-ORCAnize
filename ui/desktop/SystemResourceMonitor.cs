using System.Globalization;
using System.Runtime.InteropServices;

internal sealed class SystemResourceMonitor
{
    private const double Megabyte = 1024d * 1024;
    private const double Gigabyte = 1024d * 1024 * 1024;
    private readonly object sync = new();
    private long? previousCpuTotal;
    private long? previousCpuIdle;

    public SystemResourceSnapshot Snapshot()
    {
        lock (sync)
        {
            var memory = ReadMemory();
            var storage = ReadStorage();
            return new SystemResourceSnapshot(
                ReadCpuPercent(),
                memory?.UsedMb,
                memory?.TotalMb,
                ReadTemperatureCelsius(),
                storage?.UsedGb,
                storage?.TotalGb);
        }
    }

    private double? ReadCpuPercent()
    {
        var current = OperatingSystem.IsLinux()
            ? ReadLinuxCpuCounters()
            : OperatingSystem.IsWindows()
                ? ReadWindowsCpuCounters()
                : null;
        if (current is null)
        {
            return null;
        }

        var previousTotal = this.previousCpuTotal;
        var previousIdle = this.previousCpuIdle;
        this.previousCpuTotal = current.Value.Total;
        this.previousCpuIdle = current.Value.Idle;
        if (previousTotal is null || previousIdle is null)
        {
            return null;
        }

        var totalDelta = current.Value.Total - previousTotal.Value;
        var idleDelta = current.Value.Idle - previousIdle.Value;
        return totalDelta <= 0 || idleDelta < 0 || idleDelta > totalDelta
            ? null
            : Math.Clamp(100d * (totalDelta - idleDelta) / totalDelta, 0, 100);
    }

    private static (long Total, long Idle)? ReadLinuxCpuCounters()
    {
        try
        {
            using var reader = File.OpenText("/proc/stat");
            var fields = reader.ReadLine()?.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (fields is null || fields.Length < 5 || fields[0] != "cpu")
            {
                return null;
            }

            var total = 0L;
            var idle = 0L;
            var count = Math.Min(fields.Length - 1, 8);
            for (var index = 0; index < count; index++)
            {
                if (!long.TryParse(fields[index + 1], NumberStyles.None, CultureInfo.InvariantCulture, out var tick))
                {
                    return null;
                }

                total += tick;
                if (index is 3 or 4)
                {
                    idle += tick;
                }
            }

            return count >= 4 ? (total, idle) : null;
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    private static (long Total, long Idle)? ReadWindowsCpuCounters()
    {
        if (!GetSystemTimes(out var idleTime, out var kernelTime, out var userTime))
        {
            return null;
        }

        var idle = unchecked((long)idleTime.ToUInt64());
        var total = unchecked((long)(kernelTime.ToUInt64() + userTime.ToUInt64()));
        return (total, idle);
    }

    private static (double UsedMb, double TotalMb)? ReadMemory()
    {
        if (OperatingSystem.IsLinux())
        {
            return ReadLinuxMemory();
        }

        if (OperatingSystem.IsWindows())
        {
            var memory = new MemoryStatus { Length = (uint)Marshal.SizeOf<MemoryStatus>() };
            return GlobalMemoryStatusEx(ref memory) && memory.TotalPhysical > 0
                ? ((memory.TotalPhysical - memory.AvailablePhysical) / Megabyte, memory.TotalPhysical / Megabyte)
                : null;
        }

        return null;
    }

    private static (double UsedMb, double TotalMb)? ReadLinuxMemory()
    {
        try
        {
            long totalKb = 0;
            long? availableKb = null;
            long freeKb = 0;
            foreach (var line in File.ReadLines("/proc/meminfo"))
            {
                var fields = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
                if (fields.Length < 2 || !long.TryParse(fields[1], NumberStyles.None, CultureInfo.InvariantCulture, out var value))
                {
                    continue;
                }

                switch (fields[0])
                {
                    case "MemTotal:":
                        totalKb = value;
                        break;
                    case "MemAvailable:":
                        availableKb = value;
                        break;
                    case "MemFree:":
                        freeKb = value;
                        break;
                }
            }

            if (totalKb <= 0)
            {
                return null;
            }

            var available = Math.Clamp(availableKb ?? freeKb, 0, totalKb);
            return ((totalKb - available) / 1024d, totalKb / 1024d);
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    private static double? ReadTemperatureCelsius()
    {
        if (!OperatingSystem.IsLinux())
        {
            return null;
        }

        try
        {
            const string thermalRoot = "/sys/class/thermal";
            if (Directory.Exists(thermalRoot))
            {
                var zones = Directory.EnumerateDirectories(thermalRoot, "thermal_zone*")
                    .OrderBy(path => path, StringComparer.Ordinal)
                    .ToArray();
                foreach (var zone in zones)
                {
                    var typePath = Path.Combine(zone, "type");
                    var type = File.Exists(typePath) ? File.ReadAllText(typePath).Trim() : string.Empty;
                    if (type.Contains("cpu", StringComparison.OrdinalIgnoreCase)
                        || type.Contains("soc", StringComparison.OrdinalIgnoreCase)
                        || type.Contains("package", StringComparison.OrdinalIgnoreCase))
                    {
                        var temperature = ReadTemperatureFile(Path.Combine(zone, "temp"));
                        if (temperature is not null)
                        {
                            return temperature;
                        }
                    }
                }

                var firstZone = zones.FirstOrDefault();
                if (firstZone is not null)
                {
                    var temperature = ReadTemperatureFile(Path.Combine(firstZone, "temp"));
                    if (temperature is not null)
                    {
                        return temperature;
                    }
                }
            }

            const string hwmonRoot = "/sys/class/hwmon";
            if (!Directory.Exists(hwmonRoot))
            {
                return null;
            }

            foreach (var device in Directory.EnumerateDirectories(hwmonRoot, "hwmon*"))
            {
                var namePath = Path.Combine(device, "name");
                var name = File.Exists(namePath) ? File.ReadAllText(namePath).Trim() : string.Empty;
                if (!name.Contains("cpu", StringComparison.OrdinalIgnoreCase)
                    && !name.Contains("soc", StringComparison.OrdinalIgnoreCase)
                    && !name.Contains("thermal", StringComparison.OrdinalIgnoreCase)
                    && !name.Contains("rpi", StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                foreach (var input in Directory.EnumerateFiles(device, "temp*_input"))
                {
                    var temperature = ReadTemperatureFile(input);
                    if (temperature is not null)
                    {
                        return temperature;
                    }
                }
            }
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException)
        {
            return null;
        }

        return null;
    }

    private static double? ReadTemperatureFile(string path)
    {
        if (!File.Exists(path)
            || !long.TryParse(File.ReadAllText(path).Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var raw))
        {
            return null;
        }

        var celsius = Math.Abs(raw) >= 1000 ? raw / 1000d : raw;
        return celsius is >= -20 and <= 150 ? celsius : null;
    }

    private static (double UsedGb, double TotalGb)? ReadStorage()
    {
        try
        {
            var root = Path.GetPathRoot(AppContext.BaseDirectory);
            if (string.IsNullOrEmpty(root))
            {
                return null;
            }

            var drive = new DriveInfo(root);
            if (!drive.IsReady || drive.TotalSize <= 0)
            {
                return null;
            }

            var total = (double)drive.TotalSize;
            var used = Math.Clamp(total - drive.AvailableFreeSpace, 0, total);
            return (used / Gigabyte, total / Gigabyte);
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            return null;
        }
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct FileTime
    {
        public uint Low;
        public uint High;

        public readonly ulong ToUInt64() => ((ulong)High << 32) | Low;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Auto)]
    private struct MemoryStatus
    {
        public uint Length;
        public uint MemoryLoad;
        public ulong TotalPhysical;
        public ulong AvailablePhysical;
        public ulong TotalPageFile;
        public ulong AvailablePageFile;
        public ulong TotalVirtual;
        public ulong AvailableVirtual;
        public ulong AvailableExtendedVirtual;
    }

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetSystemTimes(out FileTime idleTime, out FileTime kernelTime, out FileTime userTime);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GlobalMemoryStatusEx(ref MemoryStatus buffer);
}

internal sealed record SystemResourceSnapshot(
    double? CpuPercent,
    double? MemoryUsedMb,
    double? MemoryTotalMb,
    double? TemperatureCelsius,
    double? StorageUsedGb,
    double? StorageTotalGb);
