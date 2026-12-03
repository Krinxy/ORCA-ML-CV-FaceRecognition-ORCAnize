# Test hardware

Reference device we start and test the program on. Source: `/var/log/kern.log` and `/var/log/syslog` of an old SD card (boot 2021-11-23, hostname `dc00059`). Everything comes from the log, not from a running device.

## Board

| Item   | Value                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------ |
| Model  | Raspberry Pi 4 Model B Rev 1.4                                                                         |
| SoC    | BCM2711 (Cortex-A72)                                                                                   |
| RAM    | 2 GB (kernel log: `1802240K` = 1760 MiB for the CPU, plus `gpu_mem=288` from `config.txt` = 2048 MiB)  |
| OS     | Raspbian 10 (Buster), kernel 5.10.63-v7l+ (32-bit, ARMv7)                                              |

## Components

| Component              | Details                                                                  | Connection                     |
| ---------------------- | ------------------------------------------------------------------------ | ------------------------------ |
| Infrared/depth camera  | Intel RealSense Depth Camera 430 (USB 8086:0ad4), UVC 1.50               | USB 3.0 (SuperSpeed, port 2-2) |
| Touch display          | Official Raspberry Pi touchscreen (`raspberrypi-ts`), framebuffer 800x480 | DSI                            |
| USB hub                | Onboard VL805 (2109:3431)                                                | internal                       |
| SD card                | SDXC "SD64G", 59.5 GiB, UHS DDR50, partitions p1 (boot) and p2 (rootfs) | SD slot                        |
| WLAN                   | Yes: Broadcom BCM43455 (`brcmfmac43455-sdio`), firmware 7.45.229         | onboard                        |
| Bluetooth              | Yes: onboard (`bluetoothd` runs)                                         | onboard                        |
| RTC                    | DS3231 at I2C 0x68 (`rtc-ds1307`, registered as rtc0)                    | I2C (GPIO 2/3)                 |
| Accelerometer          | LIS2DW12 at I2C 0x19 (per `bluecom/lis2dw12_adapter.py`)                 | I2C                            |
| Temperature/humidity   | SHT21 (per `bluecom/sht21_adapter.py`)                                   | I2C                            |
| Fan                    | PWM, 100 Hz (per `fan_control/fan.py`), pin not in code                  | GPIO                           |
| Serial                 | PL011 `ttyAMA0`                                                          | GPIO 14/15                     |
| ISP/codec              | `bcm2835-isp`, `bcm2835-codec` (`/dev/video10-18`)                       | SoC                            |

## Known issues

| Issue         | Evidence                                                              | Impact                                                    |
| ------------- | --------------------------------------------------------------------- | --------------------------------------------------------- |
| Undervoltage  | `Under-voltage detected`, 12 messages. Pi 4 needs 5 V / 3 A           | Power supply or cable too weak, throttling possible       |
| RTC           | `rtc-ds1307: probe of 1-0068 failed with error -121` in one boot      | Loose contact possible                                    |
| Filesystem    | `EXT4 recovery required`                                              | Card was removed without clean shutdown                   |
| Clock         | `fake-hwclock` stuck at 2021-11-23                                    | Time is wrong without network                             |

## Unknown (not in the log)

| Item                                       | How to find out                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| GPIO map of the 40-pin header (fan pin)    | Device must run                                                              |
| Other I2C devices besides RTC, accel, SHT21 | Device must run                                                              |
| Current temperature and throttling         | Device must run; `hwinfo.service` (`~/rbp-sd/hwinfo/`) reads it, not running yet |

## Fit with ORCAnize

| Topic                | Status                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------- |
| Architecture         | Target is arm64 (`reference.md`), the test OS is 32-bit ARMv7: needs a 64-bit OS or armv7 images |
| RAM budget           | 2 GB total, containers must fit (see `ml.models.max_mb`)                                |
| Camera               | RealSense D430 matches `ml.cameras` `source: realsense`                                 |
