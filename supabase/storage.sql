
-- Create a storage bucket for business logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('business-logos', 'business-logos', true);

-- Set up storage policy to allow authenticated users to upload their logos
CREATE POLICY "Allow authenticated users to upload logos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'business-logos');

-- Allow users to update their own logos
CREATE POLICY "Allow users to update their own logos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'business-logos');

-- Allow public access to view logos
CREATE POLICY "Allow public to view logos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'business-logos');
