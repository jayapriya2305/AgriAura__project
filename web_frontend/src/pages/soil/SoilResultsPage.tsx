import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, FlaskConical, Info } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Button, Card, CardContent, CardSkeleton, EmptyState } from '../../components/ui';
import { cropService, getApiErrorMessage } from '../../services';
import type { RecommendedCropSummary } from '../../types';
import { getCropAssetUrl } from '../../utils/assetMap';

export function SoilResultsPage() {
  const [searchParams] = useSearchParams();
  const phRaw = searchParams.get('ph') ?? '6.5';
  const ph = Number.isFinite(Number(phRaw)) ? Number(phRaw) : 6.5;
  const district = searchParams.get('district') ?? '';
  const texture = searchParams.get('texture') ?? '';

  const [crops, setCrops] = useState<RecommendedCropSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecommendations = useCallback(async () => {
    if (!texture) {
      setCrops([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await cropService.getRecommendedCrops({ ph, texture });
      if (response.success && Array.isArray(response.data)) {
        setCrops(response.data);
      } else {
        setCrops([]);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch crop recommendations.'));
      setCrops([]);
    } finally {
      setLoading(false);
    }
  }, [ph, texture]);

  useEffect(() => {
    void loadRecommendations();
  }, [loadRecommendations]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recommended Crops"
        description={
          texture
            ? `Results from get_recommended_crops.php for pH ${ph}, ${texture} texture${district ? ` in ${district}` : ''}.`
            : 'Submit soil parameters to view matching crops.'
        }
        backTo="/soil-analysis"
        backLabel="Back to Soil Analysis"
      />

      <Card variant="info">
        <CardContent className="p-4 flex items-start gap-2.5 text-xs sm:text-sm">
          <Info className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            The existing PHP endpoint (<code className="font-mono text-xs">get_recommended_crops.php</code>)
            filters MySQL rows by <strong>soil texture</strong> only. The submitted pH ({ph}) and
            district ({district || '—'}) are not currently used in the backend SQL query.
          </p>
        </CardContent>
      </Card>

      {!texture ? (
        <EmptyState
          icon={<FlaskConical className="h-6 w-6" aria-hidden="true" />}
          title="No soil parameters supplied"
          description="Choose a district, soil texture, and pH value to query suitable crops."
          action={
            <Link to="/soil-analysis">
              <Button>Open Soil Analysis</Button>
            </Link>
          }
        />
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-aura-danger" aria-hidden="true" />}
          title="Could not load recommendations"
          description={error}
          action={<Button onClick={() => void loadRecommendations()}>Retry</Button>}
        />
      ) : crops.length === 0 ? (
        <EmptyState
          icon={<FlaskConical className="h-6 w-6" aria-hidden="true" />}
          title={`No crops found for ${texture} soil`}
          description="The MySQL crops table currently has no records matching this texture. Try Loamy or Sandy, or browse the full crop catalog."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link to="/soil-analysis">
                <Button variant="outline">Adjust Soil Input</Button>
              </Link>
              <Link to="/crops">
                <Button>Browse All Crops</Button>
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {crops.map((crop) => (
            <Link
              key={crop.crop_name}
              to={`/crops/${encodeURIComponent(crop.crop_name)}`}
              className="group focus-visible:rounded-2xl"
            >
              <Card interactive className="h-full overflow-hidden flex flex-col">
                <div className="h-40 w-full overflow-hidden bg-aura-mint-100 border-b border-aura-border">
                  <img
                    src={getCropAssetUrl(crop.image_name, crop.crop_name)}
                    alt={crop.crop_name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/crops.png';
                    }}
                  />
                </div>
                <CardContent className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-aura-ink">{crop.crop_name}</p>
                    <Badge variant="success" className="mt-1">
                      {texture}
                    </Badge>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-aura-deep shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
