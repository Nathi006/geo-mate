-- Self-serve sign-up: riders and drivers can use LiftClub straight away.
--
-- Before: drivers could only post rides once an admin approved their
-- driver_applications row, and unverified riders were capped at one active
-- booking until an admin approved their ID.
--
-- After:
--   * Any account whose profile role is 'driver' can post rides.
--   * Users switch between rider and driver themselves via set_my_role().
--   * Riders have no booking cap.
--   * Document uploads (driver_applications / rider_verifications) stay as an
--     optional "Verified" trust badge that admins can review whenever they like.

-- 1) "Approved driver" now simply means "has a driver account".
--    Redefining the function keeps every policy that already calls it working
--    (e.g. groups_insert_driver_or_admin).
CREATE OR REPLACE FUNCTION public.is_approved_driver(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _uid AND p.role = 'driver');
$$;
REVOKE EXECUTE ON FUNCTION public.is_approved_driver(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_approved_driver(uuid) TO authenticated;

-- 2) Posting a ride: you must be the driver on it and have a driver account.
DROP POLICY IF EXISTS rides_insert_driver ON public.rides;
CREATE POLICY rides_insert_driver ON public.rides
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = driver_id AND public.is_approved_driver(auth.uid()));

-- 3) Editing a ride: the driver who posted it can always update it
--    (e.g. cancel or complete it), even after switching back to rider.
DROP POLICY IF EXISTS rides_update_driver ON public.rides;
CREATE POLICY rides_update_driver ON public.rides
  FOR UPDATE TO authenticated
  USING (auth.uid() = driver_id)
  WITH CHECK (auth.uid() = driver_id);

-- 4) Let users switch their own role. profiles.role is not in the column-level
--    UPDATE grant, so this SECURITY DEFINER function is the only way to change it,
--    and it only ever touches the caller's own row.
CREATE OR REPLACE FUNCTION public.set_my_role(_role public.user_role)
RETURNS public.user_role
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  UPDATE public.profiles SET role = _role WHERE id = auth.uid();
  RETURN _role;
END;
$$;
REVOKE ALL ON FUNCTION public.set_my_role(public.user_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_my_role(public.user_role) TO authenticated;

-- 5) Remove the one-active-booking cap for unverified riders.
DROP TRIGGER IF EXISTS trg_rider_booking_limit ON public.ride_requests;
DROP FUNCTION IF EXISTS public.enforce_rider_booking_limit();
