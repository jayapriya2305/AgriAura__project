import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CloudSun,
  Droplets,
  FlaskConical,
  Leaf,
  Lightbulb,
  MapPin,
  RefreshCw,
  ScanSearch,
  Sprout,
  User,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  Dialog,
  EmptyState,
  Input,
  Select,
  Skeleton,
  TableSkeleton,
} from '../components/ui';
import type { TableColumn } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  calendarService,
  cropService,
  getApiErrorMessage,
  plantService,
  weatherService,
} from '../services';
import type {
  MyGardenItem,
  PlantRecord,
  RecommendedCropSummary,
  WeatherData,
} from '../types';
import { getCropAssetUrl, getPlantAssetUrl } from '../utils/assetMap';
import { getWateringStatus } from '../utils/plantSchedule';

const SOIL_TEXTURES = ['Loamy', 'Sandy', 'Clay', 'Silty', 'Peaty', 'Chalky'] as const;

const coreModules = [
  {
    title: 'Terrace Gardening',
    description: 'Plan your space, dimensions, containers, and plant categories.',
    to: '/garden/planner',
    image: '/assets/terrace_gardening.png',
    icon: Sprout,
  },
  {
    title: 'Disease Detection',
    description: 'Inspect leaf photos with the AgriAura disease classification model.',
    to: '/disease-detection',
    image: '/assets/disease_detection.png',
    icon: ScanSearch,
  },
  {
    title: 'Recommended Crops',
    description: 'Browse crops and inspect soil, season, water, and fertilizer details.',
    to: '/crops',
    image: '/assets/crops.png',
    icon: Leaf,
  },
  {
    title: 'Soil Analysis',
    description: 'Match crops using soil pH, district, and texture inputs.',
    to: '/soil-analysis',
    image: '/assets/soil_analysis.png',
    icon: FlaskConical,
  },
];

interface TextureBucket {
  texture: string;
  crops: RecommendedCropSummary[];
}

interface CropRow extends RecommendedCropSummary {
  texture: string;
}

export function DashboardPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const userId = Number(user?.id);

  // Live crop data across all soil textures from get_recommended_crops.php
  const [buckets, setBuckets] = useState<TextureBucket[]>([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState('');
  const [activeTexture, setActiveTexture] = useState<string>('All');

  // Live user garden & calendar counts
  const [gardenPlants, setGardenPlants] = useState<MyGardenItem[]>([]);
  const [gardenLoading, setGardenLoading] = useState(true);
  const [eventCount, setEventCount] = useState<number>(0);

  // Live weather state (Open-Meteo + localStorage cache)
  const [weather, setWeather] = useState<WeatherData | null>(() => weatherService.getCachedWeather());
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [cityInput, setCityInput] = useState(() => weatherService.getCustomWeatherCity());

  // Live plant lookup using plant_recommendations.php
  const [plantSpace, setPlantSpace] = useState('Terrace');
  const [plantCategory, setPlantCategory] = useState('Vegetables');
  const [plantContainer, setPlantContainer] = useState('Clay');
  const [plants, setPlants] = useState<PlantRecord[]>([]);
  const [plantsLoading, setPlantsLoading] = useState(true);
  const [plantsError, setPlantsError] = useState('');

  const loadWeather = useCallback(
    async (preferredCity?: string) => {
      setWeatherLoading(true);
      setWeatherError('');
      try {
        const live = await weatherService.fetchLiveWeather(preferredCity);
        setWeather(live);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Weather service unavailable.';
        setWeatherError(message);
        if (preferredCity) {
          notify({ title: 'Weather lookup failed', description: message, variant: 'warning' });
        }
      } finally {
        setWeatherLoading(false);
      }
    },
    [notify]
  );

  const loadUserSummary = useCallback(async () => {
    if (!Number.isFinite(userId) || userId <= 0) {
      setGardenLoading(false);
      return;
    }
    setGardenLoading(true);
    try {
      const [gardenRes, eventsRes] = await Promise.all([
        plantService.getMyGarden(userId),
        calendarService.getEvents(userId),
      ]);
      setGardenPlants(gardenRes.success && Array.isArray(gardenRes.plants) ? gardenRes.plants : []);
      setEventCount(
        eventsRes.status === 'success' && Array.isArray(eventsRes.events)
          ? eventsRes.events.length
          : 0
      );
    } catch {
      setGardenPlants([]);
      setEventCount(0);
    } finally {
      setGardenLoading(false);
    }
  }, [userId]);

  const loadSoilCrops = useCallback(async () => {
    setCropsLoading(true);
    setCropsError('');
    try {
      const results = await Promise.all(
        SOIL_TEXTURES.map(async (texture) => {
          const response = await cropService.getRecommendedCrops({ ph: 6.5, texture });
          return {
            texture,
            crops: response.success && Array.isArray(response.data) ? response.data : [],
          };
        })
      );
      setBuckets(results);
    } catch (error) {
      setCropsError(getApiErrorMessage(error, 'Failed to load crops from backend.'));
      setBuckets([]);
    } finally {
      setCropsLoading(false);
    }
  }, []);

  const loadPlantMatches = useCallback(async () => {
    setPlantsLoading(true);
    setPlantsError('');
    try {
      const response = await plantService.getRecommendations({
        plan_space: plantSpace,
        plant_category: plantCategory,
        container_type: plantContainer,
      });
      setPlants(Array.isArray(response.plants) ? response.plants : []);
    } catch (error) {
      setPlantsError(getApiErrorMessage(error, 'Failed to load plant recommendations.'));
      setPlants([]);
    } finally {
      setPlantsLoading(false);
    }
  }, [plantSpace, plantCategory, plantContainer]);

  useEffect(() => {
    void loadSoilCrops();
    void loadUserSummary();
    void loadWeather();
  }, [loadSoilCrops, loadUserSummary, loadWeather]);

  useEffect(() => {
    void loadPlantMatches();
  }, [loadPlantMatches]);

  const allCropRows = useMemo<CropRow[]>(() => {
    const rows: CropRow[] = [];
    for (const bucket of buckets) {
      for (const crop of bucket.crops) {
        rows.push({ ...crop, texture: bucket.texture });
      }
    }
    return rows;
  }, [buckets]);

  const uniqueCropCount = useMemo(() => {
    return new Set(allCropRows.map((row) => row.crop_name)).size;
  }, [allCropRows]);

  const wateringDueCount = useMemo(() => {
    return gardenPlants.filter((plant) => getWateringStatus(plant.planting_date).dueToday).length;
  }, [gardenPlants]);

  const maxBucketCount = useMemo(() => {
    return Math.max(1, ...buckets.map((bucket) => bucket.crops.length));
  }, [buckets]);

  const filteredCropRows = useMemo(() => {
    return allCropRows.filter((row) => activeTexture === 'All' || row.texture === activeTexture);
  }, [allCropRows, activeTexture]);

  const cropColumns: TableColumn<CropRow>[] = [
    {
      key: 'crop_name',
      header: 'Crop',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <img
            src={getCropAssetUrl(row.image_name, row.crop_name)}
            alt={row.crop_name}
            loading="lazy"
            className="h-8 w-8 rounded-lg object-cover border border-aura-border shrink-0"
            onError={(e) => {
              e.currentTarget.src = '/assets/crops.png';
            }}
          />
          <span>{row.crop_name}</span>
        </div>
      ),
    },
    {
      key: 'texture',
      header: 'Soil Texture',
      render: (row) => <Badge variant="success">{row.texture}</Badge>,
    },
    {
      key: 'image_name',
      header: 'Asset Key',
      render: (row) => <code className="text-xs font-mono text-aura-muted">{row.image_name}</code>,
    },
    {
      key: 'action',
      header: 'Details',
      align: 'right',
      render: (row) => (
        <Link
          to={`/crops/${encodeURIComponent(row.crop_name)}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-aura-deep hover:underline"
        >
          View
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ),
    },
  ];

  const greetingName = user?.name || user?.username || 'Gardener';

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <section className="rounded-2xl border border-aura-border bg-white p-5 sm:p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-aura-deep">
              AgriAura Dashboard
            </p>
            <h2 className="text-2xl font-bold text-aura-heading tracking-tight">
              Welcome back, {greetingName}
            </h2>
            <p className="text-sm text-aura-muted">
              Signed in as <span className="font-medium text-aura-ink">{user?.email}</span>
              {user?.phone ? ` · ${user.phone}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/garden/planner">
              <Button leftIcon={<Sprout className="h-4 w-4" />}>Plan Garden</Button>
            </Link>
            <Link to="/soil-analysis">
              <Button variant="secondary" leftIcon={<FlaskConical className="h-4 w-4" />}>
                Soil Analysis
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Weather Banner (Open-Meteo, matching Android HomeScreen) */}
      <button
        type="button"
        onClick={() => {
          setCityInput(weatherService.getCustomWeatherCity() || weather?.city || '');
          setCityDialogOpen(true);
        }}
        className="w-full text-left rounded-2xl border border-[#b4e2f2] bg-aura-info-bg px-5 py-4 flex items-center justify-between gap-4 hover:brightness-[0.98] transition-all cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80 text-aura-info-ink">
            <CloudSun className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm sm:text-base text-aura-info-ink truncate">
              {weather ? `Weather in ${weather.city}` : weatherError ? 'Weather unavailable' : 'Live Weather'}
            </p>
            <p className="text-xs sm:text-sm text-aura-info-ink/85 truncate">
              {weatherLoading && !weather
                ? 'Loading live weather...'
                : weather
                  ? `${weather.condition} · ${weather.temperatureC.toFixed(1)}°C · Humidity ${weather.humidityPercent}%`
                  : weatherError
                    ? 'Check internet connection · Click to retry or pick city'
                    : 'Click to load live weather'}
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-aura-info-ink shrink-0">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Change city
        </span>
      </button>

      {/* Real KPI Summary Cards */}
      <section aria-label="Database and account overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-aura-muted">Saved Plants</p>
              {gardenLoading ? (
                <Skeleton className="mt-2 h-8 w-16" />
              ) : (
                <p className="mt-1 text-2xl font-bold tabular-nums text-aura-heading">
                  {gardenPlants.length}
                </p>
              )}
              <p className="mt-0.5 text-[11px] text-aura-subtle">From get_my_garden.php</p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-aura-mint-100 text-aura-deep">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-aura-muted">Watering Due Today</p>
              {gardenLoading ? (
                <Skeleton className="mt-2 h-8 w-16" />
              ) : (
                <p className="mt-1 text-2xl font-bold tabular-nums text-aura-heading">
                  {wateringDueCount}
                </p>
              )}
              <p className="mt-0.5 text-[11px] text-aura-subtle">2-day plant watering cycle</p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-aura-info-bg text-aura-info-ink">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-aura-muted">Calendar Reminders</p>
              {gardenLoading ? (
                <Skeleton className="mt-2 h-8 w-16" />
              ) : (
                <p className="mt-1 text-2xl font-bold tabular-nums text-aura-heading">
                  {eventCount}
                </p>
              )}
              <p className="mt-0.5 text-[11px] text-aura-subtle">From get_calendar_events.php</p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-aura-mint-100 text-aura-deep">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-aura-muted">Crops in Database</p>
              {cropsLoading ? (
                <Skeleton className="mt-2 h-8 w-16" />
              ) : cropsError ? (
                <p className="mt-1 text-sm font-semibold text-aura-danger">Unavailable</p>
              ) : (
                <p className="mt-1 text-2xl font-bold tabular-nums text-aura-heading">{uniqueCropCount}</p>
              )}
              <p className="mt-0.5 text-[11px] text-aura-subtle">From get_recommended_crops.php</p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-aura-mint-100 text-aura-deep">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Core 4 Modules from Android HomeScreen */}
      <section aria-label="Core AgriAura features">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-aura-heading">Explore Features</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {coreModules.map(({ title, description, to, image, icon: Icon }) => (
            <Link key={to} to={to} className="group focus-visible:rounded-2xl">
              <Card interactive className="h-full overflow-hidden flex flex-col">
                <div className="h-36 w-full overflow-hidden bg-aura-mint-100 border-b border-aura-border">
                  <img
                    src={image}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-aura-deep shrink-0" aria-hidden="true" />
                    <CardTitle className="text-base">{title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between gap-3">
                  <CardDescription className="text-xs sm:text-sm">{description}</CardDescription>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-aura-deep">
                    Open
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Soil-Crop Distribution Chart + Live Crop Table */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-4 flex flex-col">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle>Crops by Soil Texture</CardTitle>
              <CardDescription>Live counts from MySQL via get_recommended_crops.php</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void loadSoilCrops()}
              disabled={cropsLoading}
              aria-label="Refresh crop statistics"
            >
              <RefreshCw className={`h-4 w-4 ${cropsLoading ? 'animate-spin' : ''}`} />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            {cropsLoading ? (
              <div className="space-y-3">
                {SOIL_TEXTURES.map((t) => (
                  <div key={t} className="space-y-1.5">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                ))}
              </div>
            ) : cropsError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg p-3 text-sm text-aura-danger"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{cropsError}</span>
              </div>
            ) : (
              <ul className="space-y-3" aria-label="Crop count per soil texture">
                {buckets.map((bucket) => {
                  const pct = Math.round((bucket.crops.length / maxBucketCount) * 100);
                  const isSelected = activeTexture === bucket.texture;
                  return (
                    <li key={bucket.texture}>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTexture((prev) =>
                            prev === bucket.texture ? 'All' : bucket.texture
                          )
                        }
                        className="w-full text-left group cursor-pointer rounded-lg p-1 -m-1 hover:bg-aura-canvas"
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span
                            className={`font-semibold ${isSelected ? 'text-aura-deep' : 'text-aura-ink'}`}
                          >
                            {bucket.texture}
                          </span>
                          <span className="font-mono tabular-nums text-aura-muted">{bucket.crops.length}</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-aura-mint-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isSelected ? 'bg-aura-deep' : 'bg-aura-primary'
                            }`}
                            style={{ width: `${bucket.crops.length > 0 ? Math.max(pct, 6) : 0}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {activeTexture !== 'All' && (
              <div className="pt-2">
                <Button variant="outline" size="sm" onClick={() => setActiveTexture('All')}>
                  Show all textures
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="xl:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-aura-heading">Live Crop Directory</h3>
              <p className="text-sm text-aura-muted">
                Showing {filteredCropRows.length} database crop
                {filteredCropRows.length === 1 ? '' : 's'}
                {activeTexture !== 'All' ? ` for ${activeTexture} soil` : ''}.
              </p>
            </div>
            <Link to="/crops" className="text-sm font-semibold text-aura-deep hover:underline">
              Open Crops Catalog
            </Link>
          </div>

          {cropsLoading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : cropsError ? (
            <EmptyState
              icon={<AlertCircle className="h-6 w-6 text-aura-danger" aria-hidden="true" />}
              title="Unable to load crops"
              description={cropsError}
              action={<Button onClick={() => void loadSoilCrops()}>Retry</Button>}
            />
          ) : (
            <DataTable
              caption="Live crops retrieved from AgriAura MySQL database by soil texture"
              columns={cropColumns}
              rows={filteredCropRows}
              rowKey={(row) => `${row.texture}-${row.crop_name}`}
              emptyMessage="No crops match the current filter or soil texture in the database."
            />
          )}
        </div>
      </section>

      {/* Live Plant Recommendations Explorer (plant_recommendations.php) */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <CardTitle>Plant Recommendations Preview</CardTitle>
              <CardDescription>
                Live query against <code className="font-mono text-xs">plant_recommendations.php</code>.
              </CardDescription>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
              <Select
                label="Space"
                value={plantSpace}
                onChange={(e) => setPlantSpace(e.target.value)}
                options={[
                  { value: 'Terrace', label: 'Terrace' },
                  { value: 'Balcony', label: 'Balcony' },
                  { value: 'Window Sill', label: 'Window Sill' },
                  { value: 'Indoors', label: 'Indoors' },
                  { value: 'Rooftop', label: 'Rooftop' },
                ]}
              />
              <Select
                label="Category"
                value={plantCategory}
                onChange={(e) => setPlantCategory(e.target.value)}
                options={[
                  { value: 'Vegetables', label: 'Vegetables' },
                  { value: 'Herbs', label: 'Herbs' },
                  { value: 'Flowers', label: 'Flowers' },
                  { value: 'Fruits', label: 'Fruits' },
                ]}
              />
              <Select
                label="Container"
                value={plantContainer}
                onChange={(e) => setPlantContainer(e.target.value)}
                options={[
                  { value: 'Clay', label: 'Clay' },
                  { value: 'Fabric', label: 'Fabric' },
                  { value: 'Vertical', label: 'Vertical' },
                  { value: 'Wood', label: 'Wood' },
                  { value: 'Metal', label: 'Metal' },
                ]}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {plantsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : plantsError ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
            >
              <span>{plantsError}</span>
              <Button size="sm" variant="outline" onClick={() => void loadPlantMatches()}>
                Retry
              </Button>
            </div>
          ) : plants.length === 0 ? (
            <p className="py-6 text-center text-sm text-aura-muted">
              No plants in the database match {plantSpace} / {plantCategory} / {plantContainer}.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {plants.map((plant) => (
                <div
                  key={plant.id}
                  className="flex items-center gap-3 rounded-xl border border-aura-border bg-aura-canvas p-3"
                >
                  <img
                    src={getPlantAssetUrl(plant.name)}
                    alt={plant.name}
                    loading="lazy"
                    className="h-14 w-14 rounded-lg object-cover border border-aura-border shrink-0"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/crops.png';
                    }}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold text-sm text-aura-ink truncate">{plant.name}</p>
                    <p className="text-xs text-aura-muted truncate">
                      {plant.space} · {plant.light_requirement}
                    </p>
                    <Badge variant={plant.care_level === 'Easy' ? 'success' : 'warning'}>
                      {plant.care_level}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bottom Row: Tip Card + Quick Links + Data Availability Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card variant="tip">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-aura-tip-accent">
              <Lightbulb className="h-5 w-5" aria-hidden="true" />
              <CardTitle className="text-aura-tip-accent">Daily Tip</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-aura-ink leading-relaxed">
              Water early morning for better soil moisture and lower evaporation loss.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Quick Navigation</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {[
              { label: 'My Garden', to: '/my-garden', icon: Sprout },
              { label: 'Calendar', to: '/calendar', icon: Calendar },
              { label: 'Tips Hub', to: '/tips', icon: BookOpen },
              { label: 'Profile', to: '/profile', icon: User },
            ].map(({ label, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-2 rounded-xl border border-aura-border bg-aura-canvas px-3 py-2.5 text-sm font-medium text-aura-heading hover:bg-aura-mint-100 transition-colors"
              >
                <Icon className="h-4 w-4 text-aura-deep shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card variant="mint">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent Garden Plants</CardTitle>
          </CardHeader>
          <CardContent>
            {gardenLoading ? (
              <Skeleton className="h-16 w-full rounded-xl" />
            ) : gardenPlants.length === 0 ? (
              <p className="text-xs text-aura-muted">
                No plants added yet. Use Garden Planner to add your first plant.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-aura-ink">
                {gardenPlants.slice(0, 4).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span className="font-semibold truncate">{p.plant_name}</span>
                    <span className="text-aura-muted shrink-0">{p.area}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weather Location Dialog */}
      <Dialog
        open={cityDialogOpen}
        onClose={() => setCityDialogOpen(false)}
        title="Update Weather Location"
        description="Leave blank to use browser geolocation (defaults to Vellore)."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setCityDialogOpen(false);
                void loadWeather();
              }}
            >
              Refresh
            </Button>
            <Button
              onClick={() => {
                const trimmed = cityInput.trim();
                weatherService.saveCustomWeatherCity(trimmed);
                setCityDialogOpen(false);
                void loadWeather(trimmed);
              }}
            >
              Update City
            </Button>
          </>
        }
      >
        <Input
          label="City Name"
          placeholder="e.g., Vellore, Chennai, Coimbatore"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
        />
      </Dialog>
    </div>
  );
}
