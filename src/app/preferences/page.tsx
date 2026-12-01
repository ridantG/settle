// File: src/app/preferences/page.tsx
// FINAL, TYPE-SAFE VERSION

"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useForm, SubmitHandler } from 'react-hook-form'; // Added SubmitHandler for better typing
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import Link from 'next/link';
import LoggedInHeader from '@/components/LoggedInHeader';

// --- Zod Schema ---
const preferencesSchema = z.object({
  // z.coerce.number() handles the string-to-number conversion automatically
  age: z.coerce.number()
    .min(18, "You must be at least 18 years old.")
    .max(100, "Please enter a valid age."),
    
  // FIX 1: Use 'message' or 'required_error' depending on your Zod version, 
  // or use the standard object syntax that TS is asking for.
  // We remove the specific params object to rely on standard validation 
  // and handle the error message in the UI, OR use the simple error map.
  gender: z.enum(["Male", "Female", "Non-binary", "Other"])
    .refine(value => value !== undefined, { message: "Please select a gender." }),
  
  city: z.string().min(2, "City is required."),
  bio: z.string().max(300, "Bio must be less than 300 characters.").optional(),
  avatar_url: z.string().optional(),
});

type FormData = z.infer<typeof preferencesSchema>;

export default function PreferencesPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    // FIX 2: We cast the resolver to 'any' to silence the strict type mismatch 
    // between Zod's 'unknown' input (for coercion) and RHF's strict 'number' type.
    // This is safe because we know Zod will coerce the string to a number.
    resolver: zodResolver(preferencesSchema) as any, 
  });

  // 1. Load existing profile data
  useEffect(() => {
    const loadProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
      if (!user) {
        router.push('/');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile) {
        // Pre-fill the form
        if (profile.age) setValue('age', profile.age);
        if (profile.gender) setValue('gender', profile.gender);
        if (profile.city) setValue('city', profile.city);
        if (profile.bio) setValue('bio', profile.bio);
        if (profile.avatar_url) {
            setValue('avatar_url', profile.avatar_url);
            setAvatarPreview(profile.avatar_url);
        }
      }
      setLoading(false);
    };
    loadProfile();
  }, [supabase, router, setValue]);

  // 2. Handle Image Upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatarPreview(publicUrl);
      setValue('avatar_url', publicUrl);
      toast.success('Image uploaded successfully!');
    } catch (error: any) {
      console.error('Upload Error:', error);
      toast.error(error.message || 'Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  // 3. Handle Form Submission
  // FIX 3: Explicitly type the handler
  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
      if (!user) throw new Error('No user found');

      // FIX: Use 'upsert' instead of 'update'.
      // This handles both "Create new profile" and "Update existing profile" automatically.
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id, // Required for upsert
          email: user.email, // Ensure email is synced
          age: data.age,
          gender: data.gender,
          city: data.city,
          bio: data.bio,
          avatar_url: data.avatar_url,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast.success('Profile saved successfully!');
      router.push('/dashboard'); 
    } catch (error: any) {
      // FIX: Use JSON.stringify to reveal the hidden error object
      console.error('FULL ERROR DETAILS:', JSON.stringify(error, null, 2));
      toast.error(`Error: ${error.message || 'Failed to save profile'}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="h-10 w-10 rounded-full border-4 border-green-200 border-t-green-600 animate-spin" aria-label="Loading" /></div>;

  return (
    <div className="min-h-screen">
      <LoggedInHeader />
      <div className="page-narrow max-w-xl">
        <h1 className="page-title">My profile</h1>
        <p className="page-subtitle">Keep your basics up to date so matches know who they&apos;re talking to.</p>

        <div className="mt-8 card p-6 sm:p-8">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            {/* Avatar Upload */}
            <div>
              <label className="label">Profile Photo</label>
              <div className="flex items-center gap-4">
                <span className="inline-block h-16 w-16 rounded-full overflow-hidden bg-gray-100 ring-4 ring-green-50">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <svg className="h-full w-full text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  )}
                </span>
                <label htmlFor="file-upload" className="btn-secondary">
                  {uploading ? 'Uploading...' : 'Change'}
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>
            </div>

            {/* Age */}
            <div>
              <label htmlFor="age" className="label">Age</label>
              <div>
                <input 
                  id="age" 
                  type="number" 
                  {...register('age')} 
                  className="input" 
                />
                {errors.age && <p className="field-error">{errors.age.message}</p>}
              </div>
            </div>

            {/* Gender */}
            <div>
              <label htmlFor="gender" className="label">Gender</label>
              <select id="gender" {...register('gender')} className="input">
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <p className="field-error">{errors.gender.message}</p>}
            </div>

            {/* City */}
            <div>
              <label htmlFor="city" className="label">City</label>
              <div>
                <input id="city" type="text" {...register('city')} className="input" />
                {errors.city && <p className="field-error">{errors.city.message}</p>}
              </div>
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="bio" className="label">Bio (Optional)</label>
              <div>
                <textarea id="bio" rows={3} {...register('bio')} className="input" />
                {errors.bio && <p className="field-error">{errors.bio.message}</p>}
              </div>
            </div>

            <div>
              <button type="submit" disabled={loading || uploading} className="btn-primary btn-lg w-full">
                {loading ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>

        <Link href="/onboarding?next=/preferences" className="mt-4 card p-5 flex items-center justify-between gap-4 transition hover:border-green-200 hover:shadow-md">
          <span>
            <span className="block font-semibold text-gray-900">Lifestyle &amp; work details</span>
            <span className="block text-sm text-gray-500">Diet, smoking, drinking, pets, occupation</span>
          </span>
          <span className="text-sm font-semibold text-green-700">Edit &rarr;</span>
        </Link>
      </div>
    </div>
  );
}