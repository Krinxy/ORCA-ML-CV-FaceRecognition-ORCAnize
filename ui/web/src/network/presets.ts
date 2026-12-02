// =============================================================================
// Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
//
// This source code and all related materials are the property of ORCA - Open Robotic Club Ansbach (ORCA).
// They are made available under the PolyForm Noncommercial License 1.0.0
// (see LICENSE in the repository root). Members of ORCA and Hochschule Ansbach
// may use them for non-commercial purposes. Commercial use, and any use that
// goes beyond the license, requires prior written permission from ORCA.
//
// Written on behalf of ORCA. For questions about the origin, history or rights
// of this code, contact the author named below via GitHub.
//
// Author:         Krinxy
// Last modified:  2026-12-02
// =============================================================================
import type { NetworkSpec } from './types'

// Facts for this preset come from docs/architecture/ml-dotnet.md and config/config.yaml. Middle layers of the backbone are not drawn.
export const RECOGNITION_PIPELINE: NetworkSpec = {
  id: 'recognition',
  title: 'Recognition pipeline (schematic)',
  subtitle: 'From a camera frame to known or unknown. Only the stages are shown, not every layer.',
  initial: 'sface',
  groups: [
    { id: 'detect', label: 'Find the face' },
    { id: 'embed', label: 'Make the vector' },
    { id: 'decide', label: 'Decide' },
  ],
  layers: [
    { id: 'frame', kind: 'input', label: 'Camera frame', sublabel: 'stays in memory', size: 0.85, maps: 1, group: 'detect',
      detail: 'A frame from the door camera. It is processed in memory only. No image is stored.' },
    { id: 'yunet', kind: 'block', label: 'YuNet detector', sublabel: 'face and 5 landmarks', group: 'detect', role: 'muted',
      detail: 'Finds the face and 5 landmarks, which are used to align the face. Detection score threshold 0.9. YuNet 2023mar, MIT license.' },
    { id: 'crop', kind: 'input', label: 'Aligned crop', shape: '112x112x3', size: 0.5, maps: 3, group: 'detect',
      detail: 'The aligned face as RGB values 0..255 at 112x112 pixels, the input size of the embedding model.' },
    { id: 'sface', kind: 'conv', label: 'SFace backbone', sublabel: 'schematic, layers not shown', shape: 'to 128-d', size: 0.55, maps: 6, schematic: true, group: 'embed',
      detail: 'SFace 2021dec (MobileFaceNet), Apache-2.0. A convolutional network that turns the crop into a vector of 128 numbers. The layers inside are not shown here.' },
    { id: 'embedding', kind: 'flatten', label: 'Embedding', shape: '128-d vector', size: 0.5, role: 'accent', group: 'embed',
      detail: 'A vector of 128 numbers. It is all the system keeps of a face, never the picture.' },
    { id: 'match', kind: 'block', label: 'Cosine match', sublabel: 'against the nickname gallery', group: 'decide',
      detail: 'The gallery compares the cosine similarity of the vector with the stored vectors of every enrolled nickname and takes the best one.' },
    { id: 'threshold', kind: 'block', label: 'Threshold', sublabel: 'still open', role: 'muted', group: 'decide',
      detail: 'The cutoff comes from the evaluation, never a guess. Until it is decided, no decision is made and only the similarity is shown.' },
    { id: 'result', kind: 'output', label: 'Result', units: 2, nodeLabels: ['Known', 'Unknown'], role: 'output', group: 'decide',
      detail: 'Known: the nickname and similarity are shown and the person can confirm. Unknown: the face is discarded at once and the person can scan a code to join.' },
  ],
}

// A textbook example in the style of VGG, only to show how the diagram reads. It is not the ORCA model.
export const GENERIC_CNN: NetworkSpec = {
  id: 'generic',
  title: 'Generic CNN (VGG-style example)',
  subtitle: 'A textbook example to read the diagram. It is not the ORCA model.',
  note: 'Example only',
  initial: 'conv1',
  groups: [
    { id: 'features', label: 'Feature extraction' },
    { id: 'class', label: 'Classification' },
  ],
  layers: [
    { id: 'image', kind: 'input', label: 'Input', shape: '224x224x3', size: 1, maps: 3, group: 'features', detail: 'A color image: 224 by 224 pixels, 3 channels.' },
    { id: 'conv1', kind: 'conv', label: 'Conv 1', sublabel: 'Convolution + ReLU', shape: '224x224x64', size: 1, maps: 6, group: 'features',
      detail: 'Small filters slide over the image and produce 64 feature maps. ReLU keeps positive responses.' },
    { id: 'pool1', kind: 'pool', label: 'Pooling', sublabel: 'max pooling', shape: '112x112x64', size: 0.75, maps: 6, group: 'features',
      detail: 'Max pooling halves width and height and keeps the strongest response of each 2x2 area.' },
    { id: 'conv2', kind: 'conv', label: 'Conv 2', sublabel: 'Convolution + ReLU', shape: '112x112x128', size: 0.75, maps: 6, group: 'features',
      detail: 'More filters on the smaller maps: 128 feature maps, finer patterns such as edges and corners.' },
    { id: 'pool2', kind: 'pool', label: 'Pooling', sublabel: 'max pooling', shape: '56x56x128', size: 0.55, maps: 5, group: 'features', detail: 'Halves width and height again.' },
    { id: 'conv3', kind: 'conv', label: 'Conv 3', sublabel: 'Convolution + ReLU', shape: '56x56x256', size: 0.55, maps: 5, group: 'features',
      detail: '256 feature maps. Deeper layers respond to bigger parts of the object.' },
    { id: 'pool3', kind: 'pool', label: 'Pooling', sublabel: 'max pooling', shape: '28x28x256', size: 0.4, maps: 4, group: 'features', detail: 'Halves width and height again.' },
    { id: 'conv4', kind: 'conv', label: 'Conv 4', sublabel: 'Convolution + ReLU', shape: '28x28x512', size: 0.4, maps: 4, group: 'features',
      detail: '512 small feature maps with a high level of detail about the whole object.' },
    { id: 'pool4', kind: 'pool', label: 'Pooling', sublabel: 'max pooling', shape: '14x14x512', size: 0.25, maps: 3, group: 'features', detail: 'The last pooling step before the classifier.' },
    { id: 'flatten', kind: 'flatten', label: 'Flatten', shape: '100,352', size: 0.6, group: 'class', detail: 'The 14x14x512 maps are lined up into one long vector of 100,352 numbers.' },
    { id: 'fc', kind: 'dense', label: 'Fully connected', sublabel: 'ReLU', shape: '4096', units: 12, group: 'class',
      detail: 'Every number of the vector is connected to each of the 4096 nodes. Only some nodes are drawn.' },
    { id: 'out', kind: 'output', label: 'Output', shape: '1000', units: 10, role: 'output', group: 'class', detail: 'One node per class, for example 1000 classes. The largest value wins.' },
  ],
}

export const PRESETS: NetworkSpec[] = [RECOGNITION_PIPELINE, GENERIC_CNN]
