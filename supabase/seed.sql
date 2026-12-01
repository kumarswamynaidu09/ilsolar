-- Local development only. These deliberately unpublished rows are not business claims.
insert into public.editorial (id, kind, title, body, published)
values
  ('00000000-0000-4000-8000-000000000021', 'service', 'Development fixture: draft service', 'Synthetic content for checking the admin editor.', false),
  ('00000000-0000-4000-8000-000000000022', 'testimonial', 'Development fixture: draft testimonial', 'Synthetic content for checking the approval gate.', false)
on conflict (id) do nothing;

