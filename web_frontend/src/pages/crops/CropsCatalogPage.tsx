import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Leaf, Search } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, CardContent, CardSkeleton, EmptyState } from '../../components/ui';
import { cropService, getApiErrorMessage } from '../../services';
import { useDebounce } from '../../hooks/useDebounce';
import type { RecommendedCropSummary } from '../../types';
import { getCropAssetUrl } from '../../utils/assetMap';

export function CropsCatalogPage() {
  const [crops, setCrops] = useState<RecommendedCropSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);

  const loadAllCrops = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // get_recommended_crops.php requires non-empty texture; query common textures and deduplicate
      const textures = ['loam', 'sandy', 'clay', 'soil'];
      const responses = await Promise.all(
        textures.map((texture) => cropService.getRecommendedCrops({ ph: 6.5, texture }))
      );
      const unique = new Map<string, RecommendedCropSummary>();
      for (const response of responses) {
        if (response.success && Array.isArray(response.data)) {
          for (const crop of response.data) {
            if (!unique.has(crop.crop_name)) {
              unique.set(crop.crop_name, crop);
            }
          }
        }
      }
      setCrops(Array.from(unique.values()));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load crop catalog from backend.'));
      setCrops([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllCrops();
  }, [loadAllCrops]);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return crops;
    return crops.filter((crop) => crop.crop_name.toLowerCase().includes(q));
  }, [crops, debouncedQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recommended Crops"
        description={`Browse ${crops.length ? `${crops.length} ` : ''}soil-matched crops stored in the AgriAura MySQL database.`}
        actions={
          <Link to="/soil-analysis">
            <Button variant="secondary">Filter by Soil</Button>
          </Link>
        }
      />

      <search>
        <form onSubmit={(e) => e.preventDefault()} className="relative max-w-md">
          <label htmlFor="crop-catalog-search" className="visually-hidden">
            Search crops
          </label>
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-aura-muted"
            aria-hidden="true"
          />
          <input
            id="crop-catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crops..."
            className="w-full min-h-11 rounded-xl border border-aura-border-strong bg-white ps-10 pe-4 py-2 text-sm text-aura-ink placeholder:text-aura-subtle hover:border-aura-deep focus-visible:border-aura-deep"
          />
        </form>
      </search>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-aura-danger" aria-hidden="true" />}
          title="Unable to load crops"
          description={error}
          action={<Button onClick={() => void loadAllCrops()}>Retry</Button>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Leaf className="h-6 w-6" aria-hidden="true" />}
          title="No matching crops"
          description={`No database crops matched "${query.trim()}".`}
          action={
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((crop) => (
            <Link
              key={crop.crop_name}
              to={`/crops/${encodeURIComponent(crop.crop_name)}`}
              className="group focus-visible:rounded-2xl"
            >
              <Card interactive className="h-full overflow-hidden flex flex-col">
                <div className="h-44 w-full overflow-hidden bg-aura-mint-100 border-b border-aura-border">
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
                  <span className="font-semibold text-aura-ink">{crop.crop_name}</span>
                  <ArrowRight
                    className="h-4 w-4 text-aura-deep transition-transform group-hover:translate-x-0.5"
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
