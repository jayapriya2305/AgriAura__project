import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, FlaskConical } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Select } from '../../components/ui';

const DISTRICTS = ['Vellore', 'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'];
const TEXTURES = ['Sandy', 'Loamy', 'Clay', 'Silty', 'Peaty', 'Chalky'];

export function SoilAnalysisPage() {
  const navigate = useNavigate();
  const [phText, setPhText] = useState('');
  const [district, setDistrict] = useState('');
  const [texture, setTexture] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const trimmedPh = phText.trim();
    const phValue = Number(trimmedPh);

    if (!trimmedPh || !Number.isFinite(phValue)) {
      setError('Please enter a valid numeric pH value.');
      document.getElementById('soil-ph')?.focus();
      return;
    }
    if (phValue < 0 || phValue > 14) {
      setError('pH must be between 0 and 14.');
      document.getElementById('soil-ph')?.focus();
      return;
    }
    if (!district) {
      setError('Please select a district.');
      return;
    }
    if (!texture) {
      setError('Please select a soil texture.');
      return;
    }

    const params = new URLSearchParams({
      ph: String(phValue),
      district,
      texture,
    });
    navigate(`/soil-analysis/results?${params.toString()}`);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Soil pH Recommendation"
        description="Select district, soil texture, and enter your soil pH value to query suitable crops from the AgriAura database."
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aura-mint-100 text-aura-deep">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Soil Test Parameters</CardTitle>
              <CardDescription>Matches the Android SoilAnalysisScreen inputs</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              id="soil-ph"
              label="Soil pH Value (0 - 14)"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 6.5"
              value={phText}
              onChange={(e) => {
                if (/^\d{0,2}(\.\d{0,2})?$/.test(e.target.value) || e.target.value === '') {
                  setPhText(e.target.value);
                  if (error) setError('');
                }
              }}
              helperText="Neutral soil is around pH 7.0."
              required
            />

            <Select
              label="District"
              placeholder="Select District"
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                if (error) setError('');
              }}
              options={DISTRICTS.map((d) => ({ value: d, label: d }))}
              required
            />

            <Select
              label="Soil Texture"
              placeholder="Select Texture"
              value={texture}
              onChange={(e) => {
                setTexture(e.target.value);
                if (error) setError('');
              }}
              options={TEXTURES.map((t) => ({ value: t, label: t }))}
              helperText="Note: The existing PHP API currently filters database crops by soil texture only."
              required
            />

            <Button type="submit" size="lg" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
              Get Recommendations
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
