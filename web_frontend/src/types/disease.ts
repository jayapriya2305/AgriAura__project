export interface DiseaseInfo {
  symptoms: string;
  treatment: string;
  prevention: string;
}

export interface DiseasePrediction {
  index: number;
  label: string;
  displayName: string;
  confidence: number; // 0..1
  info: DiseaseInfo | null;
}

export interface DiseaseClassificationResult {
  topPrediction: DiseasePrediction;
  topK: DiseasePrediction[];
  inferenceMs: number;
  inputShape: number[];
  outputShape: number[];
}

export interface DiseaseModelMetadata {
  inputShape: number[];
  inputDtype: string;
  outputShape: number[];
  outputDtype: string;
  labelCount: number;
}
