-- Mentor profiles: the mentor directory's data, edited by the CAUSE team in the dashboard and by each mentor
-- through /mentors/edit after signing in with a code sent to their roster email.
--
-- Who can do what:
--   anon (the site's build)   reads public profiles only, and never sees login_email or is_public.
--   authenticated (a mentor)  reads and updates only the row whose login_email matches their verified email,
--                             and only the columns a mentor may change.
--   the CAUSE team            everything, through the dashboard (service role / postgres).

create table public.mentors (
  id                text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name              text not null check (char_length(btrim(name)) between 1 and 100),

  -- Set by the CAUSE team.
  regular           boolean not null default false,
  founder           boolean not null default false,
  roles             text not null default 'General Mentor',
  search            text not null default '',
  photo             boolean not null default false,  -- public/mentors/<id>.jpg exists in the repository
  login_email       text unique check (login_email is null or login_email = lower(btrim(login_email))),

  -- Set by the mentor.
  is_public         boolean not null default true,
  school            text not null default '' check (char_length(school) <= 120),
  class             text not null default '' check (class = '' or class ~ '^(19|20)[0-9]{2}$'),
  majors            text[] not null default '{}' check (cardinality(majors) <= 6),
  expertise         text[] not null default '{}' check (cardinality(expertise) <= 20),
  words             text not null default '' check (char_length(words) <= 280),
  intro             text[] not null default '{}' check (cardinality(intro) <= 8 and char_length(array_to_string(intro, '')) <= 4000),
  admitted          text[] not null default '{}' check (cardinality(admitted) <= 40),
  email             text not null default '' check (email = '' or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  facebook          text not null default '' check (facebook = '' or facebook ~ '^https?://([a-z0-9-]+\.)?facebook\.com/'),
  photo_updated_at  timestamptz,  -- set when the mentor uploads a portrait to storage (mentor-photos/<id>.jpg)

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table public.mentors is 'Mentor directory. Public rows are read at build time; each mentor edits their own row via /mentors/edit.';
comment on column public.mentors.login_email is 'Verified email the mentor signs in with (lowercase). Private: never published.';
comment on column public.mentors.is_public is 'false hides the mentor from every page of the site at the next build.';
comment on column public.mentors.email is 'Contact email shown on the public profile; empty hides it.';

create function public.mentors_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger mentors_touch before update on public.mentors
for each row execute function public.mentors_touch();

-- The id of the mentor the signed-in user is, from their verified email; null for anyone else.
create function public.my_mentor_id() returns text
language sql stable security definer set search_path = '' as $$
  select id from public.mentors where login_email = lower((select auth.jwt() ->> 'email'));
$$;

revoke execute on function public.my_mentor_id() from public, anon;
grant execute on function public.my_mentor_id() to authenticated;

-- Row level security ---------------------------------------------------------------------------------------------------

alter table public.mentors enable row level security;

create policy "Public profiles are readable by anyone"
  on public.mentors for select to anon
  using (is_public);

create policy "Mentors read their own profile"
  on public.mentors for select to authenticated
  using (login_email = lower((select auth.jwt() ->> 'email')));

create policy "Mentors update their own profile"
  on public.mentors for update to authenticated
  using (login_email = lower((select auth.jwt() ->> 'email')))
  with check (login_email = lower((select auth.jwt() ->> 'email')));

-- Column privileges: RLS picks the rows, these pick the columns. Supabase grants everything to anon and
-- authenticated by default, so start from nothing.

revoke all on public.mentors from anon, authenticated;

grant select (
  id, name, regular, founder, roles, search, photo,
  school, class, majors, expertise, words, intro, admitted, email, facebook, photo_updated_at
) on public.mentors to anon;

grant select on public.mentors to authenticated;

grant update (
  name, is_public, school, class, majors, expertise, words, intro, admitted, email, facebook, photo_updated_at
) on public.mentors to authenticated;

-- Sign-in gate -----------------------------------------------------------------------------------------------------------
-- Enabled as the "Before User Created" auth hook: only emails on the roster can get an account, so a stranger
-- asking for a code gets "not on the roster" instead of an empty account.

create function public.hook_mentors_only(event jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if exists (select 1 from public.mentors where login_email = lower(event -> 'user' ->> 'email')) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', 'This email is not on the CAUSE mentor roster. Use the email you applied with, or write to causeph@gmail.com.'
  ));
end;
$$;

revoke execute on function public.hook_mentors_only(jsonb) from public, anon, authenticated;
grant execute on function public.hook_mentors_only(jsonb) to supabase_auth_admin;

-- Portraits --------------------------------------------------------------------------------------------------------------
-- Public bucket; each mentor may write only mentor-photos/<their id>.jpg. The editor crops to 760 by 950 JPEG.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mentor-photos', 'mentor-photos', true, 2097152, array['image/jpeg']);

create policy "Mentors upload their own portrait"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'mentor-photos' and name = (select public.my_mentor_id()) || '.jpg');

create policy "Mentors replace their own portrait"
  on storage.objects for update to authenticated
  using (bucket_id = 'mentor-photos' and name = (select public.my_mentor_id()) || '.jpg')
  with check (bucket_id = 'mentor-photos' and name = (select public.my_mentor_id()) || '.jpg');

-- Upsert needs to see the existing object.
create policy "Mentors see their own portrait"
  on storage.objects for select to authenticated
  using (bucket_id = 'mentor-photos' and name = (select public.my_mentor_id()) || '.jpg');
