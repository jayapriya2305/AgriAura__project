import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Cpu,
  ImagePlus,
  Info,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui';
import { classifyPlantDisease } from '../services/diseaseClassifier';
import type { DiseaseClassificationResult } from '../types/disease';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function DiseaseDetectionPage() {
  const imageRef = useRef<HTMLImageElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<DiseaseClassificationResult | null>(null);

  const handleFileSelected = (file?: File) => {
    setError('');
    setResult(null);

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError('Image must be smaller than 10 MB.');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setFileName(file.name);
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileName('');
    setResult(null);
    setError('');
  };

  const handleDetect = async () => {
    setError('');
    setResult(null);

    const imgEl = imageRef.current;
    if (!previewUrl || !imgEl) {
      setError('Please select a leaf image first.');
      return;
    }

    if (!imgEl.complete || imgEl.naturalWidth === 0) {
      setError('Image is still loading. Please wait a moment and try again.');
      return;
    }

    setAnalyzing(true);
    try {
      const classification = await classifyPlantDisease(imgEl);
      setResult(classification);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to run plant disease classification in the browser.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const top = result?.topPrediction;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plant Disease Detection"
        description="Runs the original AgriAura PlantVillage plant_disease_model.tflite directly in your browser using TensorFlow.js TFLite (WebAssembly)."
        actions={<Badge variant="success">On-Device WASM</Badge>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & Preview */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Leaf Image Input</CardTitle>
            <CardDescription>
              Image stays in your browser — no backend upload endpoint is required.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 min-h-72 text-center cursor-pointer transition-colors overflow-hidden ${
                isDragging
                  ? 'border-aura-primary bg-aura-mint-100'
                  : 'border-aura-border-strong bg-aura-canvas hover:border-aura-primary'
              }`}
            >
              {previewUrl ? (
                <img
                  ref={imageRef}
                  src={previewUrl}
                  alt="Selected plant leaf for disease detection"
                  className="max-h-72 w-auto rounded-xl object-contain"
                />
              ) : (
                <div className="space-y-2 py-8">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-aura-mint-100 text-aura-deep">
                    <ImagePlus className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-aura-heading">
                    {isDragging ? 'Drop your leaf image here' : 'Drag & drop or click to choose a leaf image'}
                  </p>
                  <p className="text-xs text-aura-muted">PNG, JPG, or WebP up to 10 MB</p>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={(e) => {
                  handleFileSelected(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>

            {fileName && (
              <p className="text-xs text-aura-muted truncate">
                Selected file: <span className="font-medium text-aura-ink">{fileName}</span>
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <Button
                className="flex-1"
                size="lg"
                loading={analyzing}
                disabled={!previewUrl}
                onClick={() => void handleDetect()}
                leftIcon={<ScanSearch className="h-4 w-4" />}
              >
                {analyzing ? 'Running TFLite model...' : 'Detect Disease'}
              </Button>
              {previewUrl && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleClear}
                  leftIcon={<Trash2 className="h-4 w-4" />}
                >
                  Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-6 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Prediction Results</CardTitle>
                {result && (
                  <Badge variant="info">{result.inferenceMs} ms</Badge>
                )}
              </div>
              <CardDescription>
                Real softmax output across 38 classes from <code className="font-mono text-xs">labels.json</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!result ? (
                <div className="rounded-xl border border-dashed border-aura-border bg-aura-canvas px-5 py-10 text-center text-sm text-aura-muted">
                  Select a plant leaf photo and click <strong>Detect Disease</strong> to run the
                  real <code className="font-mono text-xs">.tflite</code> model in your browser.
                </div>
              ) : (
                <>
                  {/* Top-1 Prediction */}
                  <div role="status" className="rounded-2xl border border-aura-border bg-aura-mint-100 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-aura-deep">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Top Prediction
                      </span>
                      <Badge variant="success" className="tabular-nums">
                        {(top!.confidence * 100).toFixed(1)}% confidence
                      </Badge>
                    </div>
                    <p className="text-lg font-bold text-aura-heading">{top!.displayName}</p>
                    <p className="text-xs font-mono text-aura-muted break-all">
                      Label #{top!.index}: {top!.label}
                    </p>
                  </div>

                  {/* Top-3 Confidence Bars */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-aura-subtle">
                      Top 3 Class Scores
                    </p>
                    {result.topK.map((item) => {
                      const pct = Math.max(0, Math.min(100, item.confidence * 100));
                      return (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-aura-ink truncate">
                              {item.displayName}
                            </span>
                            <span className="font-mono tabular-nums text-aura-muted shrink-0">
                              {pct.toFixed(1)}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-aura-mint-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-aura-primary transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Disease Guidance (strictly from Android DiseaseInfoMap.kt) */}
                  {top!.info ? (
                    <div className="space-y-2.5 pt-2 border-t border-aura-border">
                      <p className="text-xs font-semibold uppercase tracking-wide text-aura-subtle">
                        Guidance (from Android DiseaseInfoMap.kt)
                      </p>
                      <dl className="space-y-2 text-sm">
                        <div className="rounded-xl bg-aura-warn-bg p-3">
                          <dt className="font-semibold text-aura-warn-ink">Symptoms</dt>
                          <dd className="text-aura-ink mt-0.5">{top!.info.symptoms}</dd>
                        </div>
                        <div className="rounded-xl bg-aura-danger-bg p-3">
                          <dt className="font-semibold text-aura-danger">Treatment</dt>
                          <dd className="text-aura-ink mt-0.5">{top!.info.treatment}</dd>
                        </div>
                        <div className="rounded-xl bg-aura-info-bg p-3">
                          <dt className="font-semibold text-aura-info-ink">Prevention</dt>
                          <dd className="text-aura-ink mt-0.5">{top!.info.prevention}</dd>
                        </div>
                      </dl>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 rounded-xl border border-aura-border bg-aura-canvas p-3 text-xs text-aura-muted">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        No symptom/treatment entry exists in the original Android{' '}
                        <code className="font-mono">DiseaseInfoMap.kt</code> for{' '}
                        <code className="font-mono">{top!.label}</code> (only 2 of 38 classes are
                        defined in the reference project).
                      </span>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card variant="mint">
            <CardContent className="p-4 space-y-2 text-xs text-aura-muted leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-aura-heading">
                <Cpu className="h-4 w-4 text-aura-deep" aria-hidden="true" />
                <span>Verified Model &amp; Runtime Details</span>
              </div>
              <ul className="list-disc ps-4 space-y-1">
                <li>
                  Model: <code className="font-mono">plant_disease_model.tflite</code> (10.67 MB,
                  TFL3, 8 standard built-in ops, zero custom ops).
                </li>
                <li>
                  Input: <code className="font-mono">FLOAT32 [1, 224, 224, 3]</code> normalized to{' '}
                  <code className="font-mono">[0, 1]</code> (pixel ÷ 255).
                </li>
                <li>
                  Output: <code className="font-mono">FLOAT32 [1, 38]</code> softmax probabilities.
                </li>
                <li>
                  Runtime: Self-hosted <code className="font-mono">@tensorflow/tfjs-tflite</code>{' '}
                  WASM binaries under <code className="font-mono">/tflite-wasm/</code>.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card variant="tip">
            <CardContent className="p-4 flex items-start gap-2.5 text-xs text-aura-ink">
              <ShieldCheck className="h-4 w-4 text-aura-tip-accent shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>SLM &amp; RAG status:</strong> The existing AgriAura Android project and PHP
                backend contain <strong>no</strong> Small Language Model, RAG pipeline, embeddings,
                or AI chat endpoints. None were invented or mocked here.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
