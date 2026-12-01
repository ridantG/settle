// File: src/app/onboarding/page.tsx


"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import LoggedInHeader from '@/components/LoggedInHeader';

// --- Zod Schema ---
const onboardingSchema = z.object({
  // Basic Info
  age: z.coerce.number().min(18, "You must be at least 18.").max(100),
  gender: z.enum(["Male", "Female", "Non-binary", "Other"]).refine(value => value !== undefined, { message: "Select gender" }),
  city: z.string().min(2, "City is required."),
  
  // Lifestyle Info (New Fields)
  smoking_habit: z.enum(["Non-smoker", "Smoker", "Social smoker"]).refine(value => value !== undefined, { message: "Select smoking habit" }),
  drinking_habit: z.enum(["Non-drinker", "Social drinker", "Regular drinker"]).refine(value => value !== undefined, { message: "Select drinking habit" }),
  dietary_preference: z.enum(["Vegetarian", "Non-vegetarian", "Vegan", "Eggetarian"]).refine(value => value !== undefined, { message: "Select diet" }),
  pets_description: z.string().max(100, "Keep pet details brief.").optional(), // Empty string = No pets
  
  // Professional Info (New Fields)
  occupation: z.enum(["Student", "Working Professional", "Other"]).refine(value => value !== undefined, { message: "Select occupation" }),
  employer_college: z.string().min(2, "Please enter your college or company name."),
  
  bio: z.string().max(300, "Bio max 300 chars.").optional(),
  avatar_url: z.string().optional(),
});

type FormData = z.infer<typeof onboardingSchema>;

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(onboardingSchema) as any,
  });

  // Load existing profile
  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
        if (!user) { router.push('/'); return; }

        const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

        if (profile && isMounted) {
            // Fill Basic Info
            if (profile.age) setValue('age', profile.age);
            if (profile.gender) setValue('gender', profile.gender);
            if (profile.city) setValue('city', profile.city);
            if (profile.bio) setValue('bio', profile.bio);
            if (profile.avatar_url) {
                setValue('avatar_url', profile.avatar_url);
                setAvatarPreview(profile.avatar_url);
            }
            // Fill New Fields
            if (profile.smoking_habit) setValue('smoking_habit', profile.smoking_habit);
            if (profile.drinking_habit) setValue('drinking_habit', profile.drinking_habit);
            if (profile.dietary_preference) setValue('dietary_preference', profile.dietary_preference);
            if (profile.pets_description) setValue('pets_description', profile.pets_description);
            if (profile.occupation) setValue('occupation', profile.occupation);
            if (profile.employer_college) setValue('employer_college', profile.employer_college);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadProfile();
    return () => { isMounted = false; };
  }, [supabase, router, setValue]);

  // Image Upload Logic
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || !event.target.files[0]) return;
      const file = event.target.files[0];
      const filePath = `${Math.random()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('avatars').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setAvatarPreview(publicUrl);
      setValue('avatar_url', publicUrl);
      toast.success('Photo uploaded!');
    } catch (e) { toast.error('Upload failed'); } finally { setUploading(false); }
  };

  // Submit Logic
  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
      if (!user) throw new Error("No user");

      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email,
        updated_at: new Date().toISOString(),
        // Map all fields
        age: data.age,
        gender: data.gender,
        city: data.city,
        bio: data.bio || '',
        avatar_url: data.avatar_url || '',
        smoking_habit: data.smoking_habit,
        drinking_habit: data.drinking_habit,
        dietary_preference: data.dietary_preference,
        pets_description: data.pets_description || '',
        occupation: data.occupation,
        employer_college: data.employer_college
      });

      if (error) throw error;
      toast.success('Profile Updated!');
      router.push(searchParams.get('next') || '/dashboard');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Save failed');
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="h-10 w-10 rounded-full border-4 border-green-200 border-t-green-600 animate-spin" aria-label="Loading" /></div>;

  return (
    <div className="min-h-screen">
      <LoggedInHeader />
      <div className="page-narrow">
        <div className="text-center">
          <span className="eyebrow">Takes about 2 minutes</span>
          <h1 className="page-title mt-4">Tell us about yourself</h1>
          <p className="page-subtitle">These details power your compatibility score, so the more honest you are, the better your matches.</p>
        </div>

      <div className="mt-10">
        <div className="card p-6 sm:p-10">
          <form className="space-y-8" onSubmit={handleSubmit(onSubmit)}>
            
            {/* --- Section 1: Basic Info --- */}
            <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-green-700">Basic Details</h3>
                
                {/* Photo */}
                <div className="flex items-center gap-5">
                    <div className="h-20 w-20 rounded-full overflow-hidden bg-green-50 ring-4 ring-green-100 flex items-center justify-center text-green-600 text-2xl font-bold">
                        {avatarPreview ? <img src={avatarPreview} alt="Your profile photo" className="h-full w-full object-cover" /> : '+'}
                    </div>
                    <div>
                    <label className="btn-secondary">
                        {uploading ? 'Uploading…' : avatarPreview ? 'Change photo' : 'Upload photo'}
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                    </label>
                    <p className="mt-2 text-xs text-gray-500">A clear, friendly photo helps people recognise you.</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">Age</label>
                        <input type="number" {...register('age')} className="input" />
                        {errors.age && <p className="field-error">{errors.age.message}</p>}
                    </div>
                    <div>
                        <label className="label">Gender</label>
                        <select {...register('gender')} className="input">
                            <option value="">Select...</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Non-binary">Non-binary</option>
                        </select>
                        {errors.gender && <p className="field-error">{errors.gender.message}</p>}
                    </div>
                </div>
                <div>
                    <label className="label">Current City</label>
                    <input type="text" {...register('city')} className="input" placeholder="e.g. Mumbai" />
                    {errors.city && <p className="field-error">{errors.city.message}</p>}
                </div>
            </div>

            {/* --- Section 2: Work & Education --- */}
            <div className="space-y-4 pt-8 border-t border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-widest text-green-700">Work & Education</h3>
                <div>
                    <label className="label">Occupation Status</label>
                    <select {...register('occupation')} className="input">
                        <option value="">Select...</option>
                        <option value="Student">Student</option>
                        <option value="Working Professional">Working Professional</option>
                        <option value="Other">Other</option>
                    </select>
                    {errors.occupation && <p className="field-error">{errors.occupation.message}</p>}
                </div>
                <div>
                    <label className="label">College or Company Name</label>
                    <input type="text" {...register('employer_college')} className="input" placeholder="e.g. IIT Delhi or Google" />
                    {errors.employer_college && <p className="field-error">{errors.employer_college.message}</p>}
                </div>
            </div>

            {/* --- Section 3: Lifestyle --- */}
            <div className="space-y-4 pt-8 border-t border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-widest text-green-700">Lifestyle Habits</h3>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">Smoking</label>
                        <select {...register('smoking_habit')} className="input">
                            <option value="">Select...</option>
                            <option value="Non-smoker">Non-smoker</option>
                            <option value="Smoker">Smoker</option>
                            <option value="Social smoker">Social smoker</option>
                        </select>
                        {errors.smoking_habit && <p className="field-error">{errors.smoking_habit.message}</p>}
                    </div>
                    <div>
                        <label className="label">Drinking</label>
                        <select {...register('drinking_habit')} className="input">
                            <option value="">Select...</option>
                            <option value="Non-drinker">Non-drinker</option>
                            <option value="Social drinker">Social drinker</option>
                            <option value="Regular drinker">Regular drinker</option>
                        </select>
                        {errors.drinking_habit && <p className="field-error">{errors.drinking_habit.message}</p>}
                    </div>
                </div>

                <div>
                    <label className="label">Dietary Preference</label>
                    <select {...register('dietary_preference')} className="input">
                        <option value="">Select...</option>
                        <option value="Vegetarian">Vegetarian</option>
                        <option value="Non-vegetarian">Non-vegetarian</option>
                        <option value="Eggetarian">Eggetarian</option>
                        <option value="Vegan">Vegan</option>
                    </select>
                    {errors.dietary_preference && <p className="field-error">{errors.dietary_preference.message}</p>}
                </div>

                <div>
                    <label className="label">Do you have pets? (Optional)</label>
                    <input type="text" {...register('pets_description')} className="input" placeholder="e.g. Yes, a golden retriever named Max" />
                </div>

                <div>
                    <label className="label">Bio (Optional)</label>
                    <textarea rows={3} {...register('bio')} className="input" placeholder="Tell us a bit more about you..." />
                </div>
            </div>

            <button type="submit" disabled={loading || uploading} className="btn-primary btn-lg w-full">
              {loading ? 'Saving…' : 'Save profile & continue'}
            </button>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}