import { updateInquiryStatusAction } from '@/app/admin/actions';
import { AdminSubmitButton } from '@/components/admin/AdminSubmitButton';
import { Select } from '@/components/ui/Form';

export interface CommunityInquiryRow {
  id: string;
  initiative: string;
  status: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  created_at: string;
}

const INITIATIVE_LABELS: Record<string, string> = {
  blood_donation: 'Blood Donation',
  animal_welfare: 'Animal Welfare & Akshya Patra',
  akshya_patra: 'Animal Welfare & Akshya Patra',
  green_mission: 'Green Mission',
  health_camps: 'Health Camps',
  cleanliness_drives: 'Cleanliness Drives',
  community_welfare: 'Community Welfare Programs',
  mission_2040: 'Mission Navdhara 2040',
  childcare: 'ChildCare',
  general: 'General Enquiry',
};

export function CommunityInquiriesList({
  title,
  subtitle,
  emptyMessage,
  rows,
}: {
  title: string;
  subtitle: string;
  emptyMessage: string;
  rows: CommunityInquiryRow[];
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
          {title}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
      </div>

      <div className="divide-y divide-border rounded-sm border border-border bg-paper">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">{emptyMessage}</p>
        ) : (
          rows.map((inq) => (
            <div
              key={inq.id}
              className="flex flex-col justify-between gap-4 p-5 sm:p-6 md:flex-row md:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple">
                    {INITIATIVE_LABELS[inq.initiative] ?? inq.initiative}
                  </span>
                  <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-medium capitalize text-navy">
                    {inq.status}
                  </span>
                </div>
                <p className="font-medium text-navy">
                  {inq.name} · {inq.phone}
                  {inq.email ? ` · ${inq.email}` : ''}
                </p>
                <p className="text-sm text-ink-muted">{inq.message}</p>
              </div>

              <form action={updateInquiryStatusAction} className="flex items-center gap-2">
                <input type="hidden" name="id" value={inq.id} />
                <Select name="status" defaultValue={inq.status} className="w-36">
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="archived">Archived</option>
                </Select>
                <AdminSubmitButton size="sm" variant="secondary" pendingLabel="Updating...">
                  Update
                </AdminSubmitButton>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
