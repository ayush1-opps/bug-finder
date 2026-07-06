import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersAPI } from '@/services/api';
import { useAuthStore } from '@/stores';
import toast from 'react-hot-toast';
import { CameraIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';

const schema = z.object({
  firstName: z.string().min(2, 'First name is too short'),
  lastName: z.string().min(2, 'Last name is too short'),
  bio: z.string().max(160, 'Bio must be less than 160 characters').optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

type PasswordData = z.infer<typeof passwordSchema>;

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      bio: user?.bio || '',
      company: user?.company || '',
      phone: user?.phone || '',
    }
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword, formState: { errors: passwordErrors } } = useForm<PasswordData>({
    resolver: zodResolver(passwordSchema)
  });

  const profileMutation = useMutation({
    mutationFn: (data: FormData) => usersAPI.updateProfile(data),
    onSuccess: (res) => {
      setUser(res.data.user);
      toast.success('Profile updated successfully');
    },
    onError: () => toast.error('Failed to update profile')
  });

  const avatarMutation = useMutation({
    mutationFn: (file: File) => usersAPI.updateAvatar(file),
    onSuccess: (res) => {
      setUser(res.data.user);
      toast.success('Avatar updated');
    },
    onError: () => toast.error('Failed to update avatar')
  });

  const passwordMutation = useMutation({
    mutationFn: (data: any) => usersAPI.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully');
      resetPassword();
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to change password')
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
      avatarMutation.mutate(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-surface-500 text-sm mt-1">Manage your personal information and security settings</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          {/* Avatar Card */}
          <div className="card p-6 text-center flex flex-col items-center">
            <div className="relative mb-4 group cursor-pointer">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-4 border-surface-100 dark:border-surface-800" />
              ) : (
                <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center border-4 border-surface-100 dark:border-surface-800">
                  <span className="text-3xl font-bold text-white">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                </div>
              )}
              <label htmlFor="avatar-upload" className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <CameraIcon className="w-6 h-6" />
              </label>
              <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleAvatarChange} />
            </div>
            
            <h3 className="font-bold text-lg">{user?.firstName} {user?.lastName}</h3>
            <p className="text-sm text-surface-500 mb-2">{user?.email}</p>
            <div className="flex items-center justify-center gap-2">
              <span className="badge badge-primary uppercase">{user?.role}</span>
              {user?.isVerified && (
                <span className="flex items-center gap-1 text-xs text-emerald-500 font-medium">
                  <CheckBadgeIcon className="w-4 h-4" /> Verified
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* General Info */}
          <div className="card p-6">
            <h3 className="font-semibold text-lg mb-4">General Information</h3>
            <form onSubmit={handleSubmit((data) => profileMutation.mutate(data))} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name</label>
                  <input {...register('firstName')} type="text" className="input-base" />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input {...register('lastName')} type="text" className="input-base" />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Company</label>
                  <input {...register('company')} type="text" className="input-base" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input {...register('phone')} type="tel" className="input-base" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bio</label>
                <textarea {...register('bio')} rows={3} className="input-base resize-none" placeholder="Write a short bio about yourself" />
                {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio.message}</p>}
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={profileMutation.isPending} className="btn-primary">
                  {profileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="card p-6">
            <h3 className="font-semibold text-lg mb-4">Change Password</h3>
            <form onSubmit={handlePasswordSubmit((data) => passwordMutation.mutate(data))} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Current Password</label>
                <input {...registerPassword('currentPassword')} type="password" className="input-base max-w-md" />
                {passwordErrors.currentPassword && <p className="text-red-500 text-xs mt-1">{passwordErrors.currentPassword.message}</p>}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">New Password</label>
                  <input {...registerPassword('newPassword')} type="password" className="input-base" />
                  {passwordErrors.newPassword && <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Confirm New Password</label>
                  <input {...registerPassword('confirmPassword')} type="password" className="input-base" />
                  {passwordErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword.message}</p>}
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={passwordMutation.isPending} className="btn-secondary">
                  {passwordMutation.isPending ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
