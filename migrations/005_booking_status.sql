alter table bookings add column if not exists status text not null default 'confirmed';

alter table bookings drop constraint if exists bookings_status_check;
alter table bookings add constraint bookings_status_check check (status in ('confirmed', 'cancelled'));

create index if not exists bookings_slot_status_idx on bookings (visit_date, visit_time, status);
