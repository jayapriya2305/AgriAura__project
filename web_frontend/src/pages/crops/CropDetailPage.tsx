import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, CalendarDays, Droplets, FlaskConical, Leaf, Sprout } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, CardContent, EmptyState, Skeleton } from '../../components/ui';
import { cropService, getApiErrorMessage } from '../../services';
import type { CropDetailRecord } from '../../types';
import { getCropAssetUrl } from '../../utils/assetMap';

export function CropDetailPage() {
  const { cropName = '' } = useParams<{ cropName: string }>();
  const decodedName = decodeURIComponent(cropName);

  const [crop, setCrop] = useState<CropDetailRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    if (!decodedName) {
      setCrop(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await cropService.getCropDetails(decodedName);
      if (response.success && response.data) {
        setCrop(response.data);
      } else {
        setCrop(null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load crop details.'));
      setCrop(null);
    } finally {
      setLoading(false);
    }
  }, [decodedName]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <Card className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-72 w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-6 w-6 text-aura-danger" aria-hidden="true" />}
        title="Could not load crop details"
        description={error}
        action={<Button onClick={() => void loadDetail()}>Retry</Button>}
      />
    );
  }

  if (!crop) {
    return (
      <EmptyState
        icon={<Leaf className="h-6 w-6" aria-hidden="true" />}
        title="Crop not found"
        description={`"${decodedName}" was not found in the AgriAura MySQL crops table.`}
        action={
          <Link to="/crops">
            <Button>Back to Crops</Button>
          </Link>
        }
      />
    );
  }

  const specs = [
    { label: 'Soil Type', value: crop.soil_type, icon: FlaskConical },
    { label: 'Growing Season', value: crop.season, icon: CalendarDays },
    { label: 'Water & Sunlight', value: crop.water_sunlight, icon: Droplets },
    { label: 'Fertilizer', value: crop.fertilizer, icon: Sprout },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title={crop.crop_name}
        description="Cultivation specifications retrieved live from get_crop_details.php."
        backTo="/crops"
        backLabel="Back to Recommended Crops"
      />

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-aura-mint-100 border-b lg:border-b-0 lg:border-e border-aura-border">
            <img
              src={getCropAssetUrl(crop.image_name, crop.crop_name)}
              alt={crop.crop_name}
              className="h-64 sm:h-80 lg:h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '/assets/crops.png';
              }}
            />
          </div>

          <CardContent className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <dl className="divide-y divide-[#eef5ef]">
              {specs.map(({ label, value, icon: Icon }) => (
                <div key={label} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-aura-mint-100 text-aura-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-aura-subtle">
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm sm:text-base text-aura-ink font-medium leading-relaxed">
                      {value || 'Not specified in database'}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-aura-border">
              <Link to="/soil-analysis">
                <Button variant="secondary">Check Soil Match</Button>
              </Link>
              <Link to="/garden/planner">
                <Button>Plan Garden Space</Button>
              </Link>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
