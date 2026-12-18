-- Datos de demostración para el pitch (cuentas de prueba). Contraseña común: Piso2026!
create extension if not exists pgcrypto;
do $$
declare
  pw text := 'Piso2026!';
  base text := 'https://pisocompartido-tau.vercel.app/demo/';
  ua uuid := gen_random_uuid(); ub uuid := gen_random_uuid(); uc uuid := gen_random_uuid();
  ud uuid := gen_random_uuid(); ux uuid := gen_random_uuid();
  f uuid := gen_random_uuid();
  ma uuid := gen_random_uuid(); mb uuid := gen_random_uuid(); mc uuid := gen_random_uuid(); mx uuid := gen_random_uuid();
  r record;
begin
  for r in select * from (values
      (ua, 'ana@pisocompartido.app', 'Ana'), (ub, 'beto@pisocompartido.app', 'Beto'),
      (uc, 'carla@pisocompartido.app', 'Carla'), (ud, 'dani@pisocompartido.app', 'Dani'),
      (ux, 'borrar@pisocompartido.app', 'Xavi')) as t(id, email, name)
  loop
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated', r.email,
      crypt(pw, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}',
      jsonb_build_object('name', r.name), now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), r.id, r.id::text,
      jsonb_build_object('sub', r.id::text, 'email', r.email, 'email_verified', true), 'email', now(), now(), now());
  end loop;
  update auth.users set raw_user_meta_data = raw_user_meta_data || jsonb_build_object('avatar_url', base || 'dmitry.jpg') where id = ua;
  update auth.users set raw_user_meta_data = raw_user_meta_data || jsonb_build_object('avatar_url', base || 'jorge.jpg') where id = ub;

  insert into public.flats (id, name, invite_code, created_by) values (f, 'Ponzano 14 (demo)', 'PZN4K7', ua);
  insert into public.members (id, flat_id, user_id, display_name, avatar_url, joined_at) values
    (ma, f, ua, 'Ana', base || 'dmitry.jpg', now() - interval '30 days'),
    (mb, f, ub, 'Beto', base || 'jorge.jpg', now() - interval '29 days'),
    (mc, f, uc, 'Carla', null, now() - interval '28 days'),
    (mx, f, ux, 'Xavi', null, now() - interval '20 days');
  insert into public.expenses (flat_id, description, amount, paid_by, split_between, created_at) values
    (f, 'Mercadona', 63.90, ma, '{}', now() - interval '1 day'),
    (f, 'Factura luz', 48.30, mb, '{}', now() - interval '3 days'),
    (f, 'Internet', 30.00, ma, '{}', now() - interval '5 days'),
    (f, 'Bolsas de basura', 4.95, mc, '{}', now() - interval '6 days'),
    (f, 'Cena de piso', 42.00, mx, array[ma, mb, mx], now() - interval '8 days');
  insert into public.chores (flat_id, title) values
    (f, 'Sacar la basura'), (f, 'Limpiar el baño'), (f, 'Fregar la cocina'), (f, 'Barrer el salón');
end $$;
