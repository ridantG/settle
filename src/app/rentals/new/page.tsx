"use client";

import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import { rentalSchema, type RentalSchema } from '@/lib/schemas';
import LoggedInHeader from '@/components/LoggedInHeader';
import MultiImageUpload from '@/components/MultiImageUpload';
import { type User } from '@supabase/supabase-js';

export default function CreateRentalPage() {
    const supabase = useMemo(() => createClient(), []);
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
            if (!user) router.push('/');
            else setUser(user);
        };
        fetchUser();
    }, [supabase, router]);

    // THE FIX IS HERE: We remove the 'resolver' from useForm.
    // The form now only manages state.
    const { register, handleSubmit, control, formState: { isSubmitting } } = useForm<RentalSchema>({
        defaultValues: {
            title: "",
            category: "",
            city: "",
            description: "",
            price: 0,
            image_urls: []
        }
    });

    // THE FIX IS HERE: We now perform validation manually inside onSubmit.
    const onSubmit = async (data: RentalSchema) => {
        // 1. Manually validate the data using the schema
        const result = rentalSchema.safeParse(data);

        // 2. Check if validation failed
        if (!result.success) {
            // Find the first error message and show it
            const firstError = Object.values(result.error.flatten().fieldErrors)[0]?.[0];
            toast.error(firstError || "Please check your form for errors.");
            return;
        }

        // 3. If validation succeeds, send the (now-safe) data to the API
        const response = await fetch('/api/rentals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(result.data) // We use result.data, not the raw form data
        });

        if (response.ok) {
            toast.success("Listing created successfully!");
            router.push('/rentals');
        } else {
            toast.error("Failed to create listing. Please try again.");
        }
    };

    if (!user) return <div className="min-h-screen flex items-center justify-center"><div className="h-10 w-10 rounded-full border-4 border-green-200 border-t-green-600 animate-spin" aria-label="Loading" /></div>;

    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page-narrow max-w-2xl">
                <h1 className="page-title">Post a rental</h1>
                <p className="page-subtitle">List furniture, electronics or anything else you'd like to rent out.</p>
                <form onSubmit={handleSubmit(onSubmit)} className="card mt-8 p-6 sm:p-8 space-y-6">
                    <div>
                        <label htmlFor="title" className="label">Title</label>
                        <input {...register("title")} id="title" className="input" placeholder="e.g., Gently Used Study Table" />
                    </div>
                    <div>
                        <label htmlFor="category" className="label">Category</label>
                        <select {...register("category")} id="category" defaultValue="" className="input">
                            <option value="" disabled>Select a category...</option>
                            <option value="furniture">Furniture</option>
                            <option value="electronics">Electronics</option>
                            <option value="books">Books</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="price" className="label">Price per month (₹)</label>
                            <input {...register("price")} id="price" type="number" className="input" placeholder="1000" />
                        </div>
                        <div>
                            <label htmlFor="city" className="label">City</label>
                            <input {...register("city")} id="city" className="input" placeholder="e.g., Bhopal" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="description" className="label">Description</label>
                        <textarea {...register("description")} id="description" rows={4} className="input" placeholder="Describe your item..."></textarea>
                    </div>
                    <div>
                        <label className="label">Photos <span className="font-normal text-gray-400">(up to 6)</span></label>
                        <Controller name="image_urls" control={control} render={({ field }) => (
                            <MultiImageUpload 
                                user={user} 
                                bucket="rental-images" 
                                initialImageUrls={field.value} 
                                onUploadSuccess={(urls) => field.onChange(urls)} 
                            />
                        )} />
                    </div>
                    <div>
                        <button type="submit" disabled={isSubmitting} className="btn-primary btn-lg w-full">
                            {isSubmitting ? 'Posting…' : 'Publish listing'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}