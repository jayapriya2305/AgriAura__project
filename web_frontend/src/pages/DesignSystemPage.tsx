import { useState } from 'react';
import { Bell, Lock, Mail, Sprout, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardSkeleton,
  ConfirmDialog,
  DataTable,
  Dialog,
  EmptyState,
  Input,
  Select,
  TableSkeleton,
} from '../components/ui';
import type { TableColumn } from '../components/ui';
import { useToast } from '../hooks/useToast';

const brandSwatches = [
  { name: 'Primary', token: '#16C25D', className: 'bg-aura-primary' },
  { name: 'Deep Green', token: '#0B6A33', className: 'bg-aura-deep' },
  { name: 'Forest', token: '#004D40', className: 'bg-aura-forest' },
  { name: 'Heading', token: '#0B4F2F', className: 'bg-aura-heading' },
  { name: 'Mint 100', token: '#E9FBEA', className: 'bg-aura-mint-100 border border-aura-border' },
  { name: 'Canvas', token: '#F6FFF5', className: 'bg-aura-canvas border border-aura-border' },
  { name: 'Tip Surface', token: '#FFF3C1', className: 'bg-aura-tip-bg border border-[#f2dc88]' },
  { name: 'Danger', token: '#D32F2F', className: 'bg-aura-danger' },
];

interface ApiContractRow {
  module: string;
  endpoint: string;
  method: string;
  stage: string;
}

const contractRows: ApiContractRow[] = [
  { module: 'Authentication', endpoint: 'login.php', method: 'POST', stage: 'Stage 05' },
  { module: 'Registration', endpoint: 'register.php', method: 'POST', stage: 'Stage 05' },
  { module: 'Password Recovery', endpoint: 'send_otp.php', method: 'POST', stage: 'Stage 05' },
  { module: 'Garden Planner', endpoint: 'save_containers.php', method: 'POST', stage: 'Stage 07' },
  { module: 'Soil Analysis', endpoint: 'get_recommended_crops.php', method: 'GET', stage: 'Stage 07' },
  { module: 'Crop Details', endpoint: 'get_crop_details.php', method: 'GET', stage: 'Stage 07' },
];

const contractColumns: TableColumn<ApiContractRow>[] = [
  { key: 'module', header: 'Module', render: (row) => row.module },
  {
    key: 'endpoint',
    header: 'PHP Endpoint',
    render: (row) => <code className="text-xs font-mono text-aura-heading">{row.endpoint}</code>,
  },
  {
    key: 'method',
    header: 'Method',
    render: (row) => <Badge variant={row.method === 'GET' ? 'info' : 'success'}>{row.method}</Badge>,
  },
  { key: 'stage', header: 'Integration', render: (row) => row.stage },
];

export function DesignSystemPage() {
  const { notify } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="space-y-8">
      <PageHeader
        title="AgriAura Design System"
        description="Reusable, responsive, accessible UI primitives aligned with AgriAura's green brand identity. No API calls are active yet."
        actions={<Badge variant="success">Stage 03 Ready</Badge>}
      />

      {/* Brand Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Color Tokens</CardTitle>
          <CardDescription>Extracted from the existing AgriAura Android Compose screens.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {brandSwatches.map((swatch) => (
              <div key={swatch.name} className="space-y-1.5">
                <div className={`h-14 w-full rounded-xl ${swatch.className}`} />
                <p className="text-xs font-semibold text-aura-ink">{swatch.name}</p>
                <p className="text-[11px] font-mono text-aura-muted">{swatch.token}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Buttons & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <CardDescription>Minimum 40–48px tap targets with clear hover and focus-visible states.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary">Primary</Button>
              <Button variant="forest">Forest</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="warning">Recovery CTA</Button>
              <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                Danger
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button loading>Saving…</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Badges &amp; Status Tags</CardTitle>
            <CardDescription>Used for care levels, HTTP methods, and workflow stages.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2.5">
            <Badge variant="success">Easy Care</Badge>
            <Badge variant="warning">Medium Care</Badge>
            <Badge variant="info">Partial Sun</Badge>
            <Badge variant="danger">Action Required</Badge>
            <Badge variant="neutral">Read Only</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Form Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Form Inputs &amp; Selects</CardTitle>
          <CardDescription>Visible stacked labels, accessible error states, and password toggle.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="gardener@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              helperText="Use your registered AgriAura account email."
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              leftIcon={<Lock className="h-4 w-4" />}
            />
            <Input
              label="Soil pH Value"
              type="text"
              inputMode="decimal"
              defaultValue="16.5"
              error="pH must be between 0 and 14."
            />
            <Select
              label="Soil Texture"
              placeholder="Select Texture"
              defaultValue="Loamy"
              options={[
                { value: 'Sandy', label: 'Sandy' },
                { value: 'Loamy', label: 'Loamy' },
                { value: 'Clay', label: 'Clay' },
                { value: 'Silty', label: 'Silty' },
                { value: 'Peaty', label: 'Peaty' },
                { value: 'Chalky', label: 'Chalky' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Dialogs & Toasts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Native Modal Dialogs</CardTitle>
            <CardDescription>
              Built on native &lt;dialog&gt; with focus containment, Esc dismissal, and scroll locking.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Open Standard Dialog
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open Confirm Dialog
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Toast Notifications</CardTitle>
            <CardDescription>Stackable, keyboard-dismissible alerts in a dedicated region.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <Button
              size="sm"
              leftIcon={<Bell className="h-4 w-4" />}
              onClick={() =>
                notify({
                  title: 'Container preference saved',
                  description: 'Example success toast styling.',
                  variant: 'success',
                })
              }
            >
              Success
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                notify({
                  title: 'Stage 03 preview mode',
                  description: 'PHP API integration starts in Stage 04.',
                  variant: 'info',
                })
              }
            >
              Info
            </Button>
            <Button
              size="sm"
              variant="warning"
              onClick={() =>
                notify({
                  title: 'Check soil pH range',
                  description: 'Enter a value between 0 and 14.',
                  variant: 'warning',
                })
              }
            >
              Warning
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() =>
                notify({
                  title: 'Connection unavailable',
                  description: 'Verify XAMPP Apache is running.',
                  variant: 'error',
                })
              }
            >
              Error
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Responsive Data Table */}
      <section className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-aura-heading">Responsive Data Table</h3>
          <p className="text-sm text-aura-muted">
            Actual PHP API endpoints scheduled for integration. Resize below 600px to see stacked card layout.
          </p>
        </div>
        <DataTable
          caption="Existing AgriAura PHP backend endpoints scheduled for integration"
          columns={contractColumns}
          rows={contractRows}
          rowKey={(row) => row.endpoint}
        />
      </section>

      {/* Loading Skeletons & Empty State */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-aura-heading">Loading Skeletons &amp; Empty State</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardSkeleton />
          <TableSkeleton rows={3} columns={3} />
          <EmptyState
            icon={<Sprout className="h-6 w-6" aria-hidden="true" />}
            title="No plants yet"
            description="Empty states clearly guide users toward the next action without fake placeholder items."
            action={<Button size="sm">Plan Garden</Button>}
          />
        </div>
      </section>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Garden Space Summary"
        description="Accessible modal dialog using the native HTML dialog element."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setModalOpen(false)}>Got it</Button>
          </>
        }
      >
        <p className="text-aura-muted">
          Press <kbd className="rounded border border-aura-border bg-aura-mint-100 px-1.5 py-0.5 text-xs font-mono">Esc</kbd>,
          click outside, or press Close to dismiss. Focus automatically returns to the trigger button.
        </p>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() =>
          notify({ title: 'Confirmation accepted', description: 'Preview only — no data was changed.', variant: 'info' })
        }
        title="Confirm destructive action?"
        description="The safe Cancel button receives initial focus on destructive confirmations."
        confirmLabel="Confirm"
        destructive
      />
    </div>
  );
}
