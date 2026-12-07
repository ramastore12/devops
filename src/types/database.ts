export type RoleName = "super_admin" | "admin" | "member";

export type GenderType = "L" | "P";
export type MemberStatus = "active" | "inactive" | "suspended";
export type AttendanceStatus = "hadir" | "izin" | "sakit" | "alpa";
export type InvoiceStatus = "unpaid" | "paid" | "overdue" | "cancelled";
export type PaymentStatus = "pending" | "verified" | "rejected";
export type PaymentMethod = "bank_transfer" | "cash" | "qris" | "gateway";
export type NewsStatus = "draft" | "published";
export type ClassStatus = "active" | "inactive" | "full";
export type AnnouncementPriority = "normal" | "important" | "urgent";

export interface Role {
  id: string;
  name: RoleName;
  display_name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  role_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  roles?: Role;
}

export interface MartialArt {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  profile_id: string | null;
  member_code: string;
  full_name: string;
  gender: GenderType;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  join_date: string;
  martial_art_id: string | null;
  belt_level: string;
  photo_url: string | null;
  status: MemberStatus;
  emergency_contact: string | null;
  created_at: string;
  updated_at: string;
  martial_arts?: MartialArt;
  profiles?: Profile;
}

export interface DojoClass {
  id: string;
  martial_art_id: string;
  instructor_id: string | null;
  instructor_name: string;
  name: string;
  description: string | null;
  location: string;
  capacity: number;
  status: ClassStatus;
  created_at: string;
  updated_at: string;
  martial_arts?: MartialArt;
}

export interface ClassSchedule {
  id: string;
  class_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  location_override: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  classes?: DojoClass;
}

export interface ClassMember {
  id: string;
  class_id: string;
  member_id: string;
  enrolled_at: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  member_id: string;
  class_schedule_id: string;
  attendance_date: string;
  check_in_at: string;
  check_out_at: string | null;
  status: AttendanceStatus;
  is_manual: boolean;
  notes: string | null;
  recorded_by: string | null;
  corrected_by: string | null;
  correction_reason: string | null;
  created_at: string;
  updated_at: string;
  members?: Member;
  class_schedules?: ClassSchedule;
}

export interface MembershipFee {
  id: string;
  martial_art_id: string | null;
  name: string;
  amount: number;
  due_day: number;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  member_id: string;
  membership_fee_id: string | null;
  billing_month: number;
  billing_year: number;
  amount: number;
  due_date: string;
  status: InvoiceStatus;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  members?: Member;
  payments?: Payment[];
}

export interface Payment {
  id: string;
  invoice_id: string;
  member_id: string;
  amount: number;
  payment_method: PaymentMethod;
  proof_url: string | null;
  status: PaymentStatus;
  paid_by_notes: string | null;
  verification_notes: string | null;
  verified_by: string | null;
  verified_at: string | null;
  payment_gateway: string | null;
  gateway_reference: string | null;
  gateway_payload: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  invoices?: Invoice;
  members?: Member;
}

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface NewsArticle {
  id: string;
  category_id: string | null;
  author_id: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  thumbnail_url: string | null;
  status: NewsStatus;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  news_categories?: NewsCategory;
  profiles?: Pick<Profile, "id" | "full_name" | "avatar_url">;
}

export interface Announcement {
  id: string;
  author_id: string | null;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
  profiles?: Pick<Profile, "id" | "full_name" | "email">;
}
