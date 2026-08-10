-- Create the availability_notifications table
CREATE TABLE IF NOT EXISTS availability_notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  doctor_id integer not null,
  doctor_name text not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Note: To complete the notification feature, you can add a trigger in your Supabase dashboard
-- that fires when a doctor's schedule updates (for example, if a cancellation occurs).
-- Example of the trigger function:

/*
CREATE OR REPLACE FUNCTION handle_doctor_availability()
RETURNS TRIGGER AS $$
BEGIN
  -- If a doctor becomes available, notify all users waiting for that doctor
  IF NEW.is_booked = false AND OLD.is_booked = true THEN
    -- In a real app, this might insert into an 'email_queue' or send a webhook
    -- Update the notification status to 'notified'
    UPDATE availability_notifications 
    SET status = 'notified'
    WHERE doctor_id = NEW.id AND status = 'pending';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_doctor_availability_change
  AFTER UPDATE ON doctors -- (Assuming you have a doctors table)
  FOR EACH ROW
  EXECUTE FUNCTION handle_doctor_availability();
*/
