import type { Tensor } from '@tensorflow/tfjs-core';
import type { TFLiteModel } from '@tensorflow/tfjs-tflite';
import type {
  DiseaseClassificationResult,
  DiseaseInfo,
  DiseaseModelMetadata,
  DiseasePrediction,
} from '../types/disease';

const MODEL_URL = '/models/plant_disease_model.tflite';
const LABELS_URL = '/models/labels.json';
const WASM_PATH = '/tflite-wasm/';
const INPUT_SIZE = 224;

/**
 * Exact disease guidance entries mirrored from Android DiseaseInfoMap.kt.
 * Only 2 of 38 classes exist in the original project; others honestly return null.
 */
const DISEASE_INFO_MAP: Record<string, DiseaseInfo> = {
  Apple___Cedar_apple_rust: {
    symptoms: 'Orange spots on leaves and fruit',
    treatment: 'Apply fungicide, remove infected leaves',
    prevention: 'Plant resistant varieties, avoid cedar trees',
  },
  Tomato___healthy: {
    symptoms: 'No visible symptoms',
    treatment: 'No treatment required',
    prevention: 'Maintain proper watering and care',
  },
};

export function formatPlantVillageLabel(rawLabel: string): string {
  return rawLabel
    .replace(/___/g, ' — ')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

let cachedModel: TFLiteModel | null = null;
let cachedLabels: string[] | null = null;
let loadingPromise: Promise<{ model: TFLiteModel; labels: string[] }> | null = null;

async function ensureLoaded(): Promise<{
  model: TFLiteModel;
  labels: string[];
  tf: typeof import('@tensorflow/tfjs-core');
}> {
  const tf = await import('@tensorflow/tfjs-core');
  await import('@tensorflow/tfjs-backend-cpu');
  if (tf.getBackend() !== 'cpu') {
    await tf.setBackend('cpu');
  }
  await tf.ready();

  if (cachedModel && cachedLabels) {
    return { model: cachedModel, labels: cachedLabels, tf };
  }

  if (!loadingPromise) {
    loadingPromise = (async () => {
      const tflite = await import('@tensorflow/tfjs-tflite');
      tflite.setWasmPath(WASM_PATH);

      const [model, labelsResponse] = await Promise.all([
        tflite.loadTFLiteModel(MODEL_URL),
        fetch(LABELS_URL),
      ]);

      if (!labelsResponse.ok) {
        throw new Error(`Failed to load labels.json (HTTP ${labelsResponse.status}).`);
      }

      const labelMap = (await labelsResponse.json()) as Record<string, number>;
      const entries = Object.entries(labelMap);
      const maxIndex = entries.reduce((max, [, idx]) => Math.max(max, idx), -1);

      if (maxIndex < 0) {
        throw new Error('labels.json does not contain any class mappings.');
      }

      const labels = new Array<string>(maxIndex + 1).fill('');
      for (const [label, index] of entries) {
        labels[index] = label;
      }

      cachedModel = model;
      cachedLabels = labels;
      return { model, labels };
    })().catch((err) => {
      loadingPromise = null;
      throw err;
    });
  }

  const { model, labels } = await loadingPromise;
  return { model, labels, tf };
}

export async function getDiseaseModelMetadata(): Promise<DiseaseModelMetadata> {
  const { model, labels } = await ensureLoaded();
  const input = model.inputs[0];
  const output = model.outputs[0];

  return {
    inputShape: input?.shape ?? [1, INPUT_SIZE, INPUT_SIZE, 3],
    inputDtype: input?.dtype ?? 'float32',
    outputShape: output?.shape ?? [1, labels.length],
    outputDtype: output?.dtype ?? 'float32',
    labelCount: labels.length,
  };
}

/**
 * Runs real browser-side TFLite inference using the unmodified plant_disease_model.tflite.
 * Input: FLOAT32 [1, 224, 224, 3] normalized to [0, 1] (pixel / 255).
 * Output: FLOAT32 [1, 38] softmax probabilities.
 */
export async function classifyPlantDisease(
  imageElement: HTMLImageElement
): Promise<DiseaseClassificationResult> {
  const { model, labels, tf } = await ensureLoaded();

  const startedAt = performance.now();

  const outputTensor = tf.tidy(() => {
    const raw = tf.browser.fromPixels(imageElement, 3);
    const resized = tf.image.resizeBilinear(raw, [INPUT_SIZE, INPUT_SIZE]);
    const normalized = tf.div(tf.cast(resized, 'float32'), 255);
    const batched = tf.expandDims(normalized, 0);

    return model.predict(batched) as Tensor;
  });

  const scoresArray = await outputTensor.data();
  outputTensor.dispose();

  const inferenceMs = Math.round(performance.now() - startedAt);
  const scores = Array.from(scoresArray);

  if (scores.length !== labels.length) {
    throw new Error(
      `Model output length (${scores.length}) does not match labels.json (${labels.length}).`
    );
  }

  const ranked: DiseasePrediction[] = scores
    .map((confidence, index) => {
      const label = labels[index] || `Class_${index}`;
      return {
        index,
        label,
        displayName: formatPlantVillageLabel(label),
        confidence,
        info: DISEASE_INFO_MAP[label] ?? null,
      };
    })
    .sort((a, b) => b.confidence - a.confidence);

  return {
    topPrediction: ranked[0],
    topK: ranked.slice(0, 3),
    inferenceMs,
    inputShape: model.inputs[0]?.shape ?? [1, INPUT_SIZE, INPUT_SIZE, 3],
    outputShape: model.outputs[0]?.shape ?? [1, labels.length],
  };
}
