
-- Fix the update_app_settings function to include proper WHERE clause
CREATE OR REPLACE FUNCTION public.update_app_settings(
  p_login_title TEXT,
  p_login_subtitle TEXT,
  p_primary_color TEXT,
  p_secondary_color TEXT,
  p_logo_url TEXT
)
RETURNS SETOF app_settings AS $$
DECLARE
  v_count INTEGER;
  v_result app_settings;
  v_id UUID;
BEGIN
  -- Check if settings exist
  SELECT COUNT(*), MAX(id) INTO v_count, v_id FROM app_settings;
  
  IF v_count > 0 THEN
    -- Update existing settings (WITH WHERE CLAUSE)
    UPDATE app_settings
    SET 
      login_title = p_login_title,
      login_subtitle = p_login_subtitle,
      primary_color = p_primary_color,
      secondary_color = p_secondary_color,
      logo_url = p_logo_url,
      updated_at = now()
    WHERE id = v_id  -- This was missing
    RETURNING * INTO v_result;
  ELSE
    -- Insert new settings
    INSERT INTO app_settings (
      login_title,
      login_subtitle,
      primary_color,
      secondary_color,
      logo_url
    )
    VALUES (
      p_login_title,
      p_login_subtitle,
      p_primary_color,
      p_secondary_color,
      p_logo_url
    )
    RETURNING * INTO v_result;
  END IF;
  
  RETURN NEXT v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
