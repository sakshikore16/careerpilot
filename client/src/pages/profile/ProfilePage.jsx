import React, { useContext, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FiSave, FiLock, FiAlertCircle, FiCheck, FiChevronLeft, FiPlus, FiX } from 'react-icons/fi';
import { AuthContext } from '../../contexts/AuthContext';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const ProfilePage = () => {
  const { user, updateProfile, changePassword } = useContext(AuthContext);

  // Status states for notifications
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Skills tags list state
  const [skillsList, setSkillsList] = useState([]);
  const [newSkill, setNewSkill] = useState('');

  // Forms setup
  const { register: regProfile, handleSubmit: handleProfileSubmit, setValue: setProfileValue } = useForm();
  const { register: regPassword, handleSubmit: handlePasswordSubmit, watch: watchPassword, reset: resetPasswordForm, formState: { errors: passwordErrors } } = useForm();

  const newPasswordVal = watchPassword('newPassword');

  // Load user data into form
  useEffect(() => {
    if (user) {
      setProfileValue('name', user.name);
      setProfileValue('bio', user.bio || '');
      setProfileValue('college', user.college || '');
      setProfileValue('degree', user.degree || '');
      setProfileValue('graduationYear', user.graduationYear || new Date().getFullYear());
      setProfileValue('github', user.socialLinks?.github || '');
      setProfileValue('linkedin', user.socialLinks?.linkedin || '');
      setProfileValue('portfolio', user.socialLinks?.portfolio || '');
      setSkillsList(user.skills || []);
    }
  }, [user, setProfileValue]);

  // Handle Profile save
  const onProfileSubmit = async (data) => {
    setProfileSuccess('');
    setProfileError('');
    setIsSavingProfile(true);

    const payload = {
      name: data.name,
      bio: data.bio,
      college: data.college,
      degree: data.degree,
      graduationYear: Number(data.graduationYear),
      skills: skillsList,
      socialLinks: {
        github: data.github,
        linkedin: data.linkedin,
        portfolio: data.portfolio
      }
    };

    const result = await updateProfile(payload);
    setIsSavingProfile(false);

    if (result.success) {
      setProfileSuccess('Profile details updated successfully.');
      setTimeout(() => setProfileSuccess(''), 4000);
    } else {
      setProfileError(result.message);
    }
  };

  // Handle Password change
  const onPasswordSubmit = async (data) => {
    setPasswordSuccess('');
    setPasswordError('');
    setIsSavingPassword(true);

    const result = await changePassword(data.currentPassword, data.newPassword);
    setIsSavingPassword(false);

    if (result.success) {
      setPasswordSuccess('Password changed successfully.');
      resetPasswordForm();
      setTimeout(() => setPasswordSuccess(''), 4000);
    } else {
      setPasswordError(result.message);
    }
  };

  // Add skill tag
  const handleAddSkill = (e) => {
    e.preventDefault();
    const cleanSkill = newSkill.trim();
    if (cleanSkill && !skillsList.includes(cleanSkill)) {
      setSkillsList([...skillsList, cleanSkill]);
      setNewSkill('');
    }
  };

  // Delete skill tag
  const handleRemoveSkill = (skillToRemove) => {
    setSkillsList(skillsList.filter(s => s !== skillToRemove));
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto flex flex-col gap-6 select-none">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/dashboard" className="p-2 bg-dark-900 border border-white/[0.04] hover:bg-dark-800 text-dark-300 hover:text-white rounded-lg transition-all">
          <FiChevronLeft className="text-lg" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Profile Settings</h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">Manage your personal information, links, and credentials.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mt-4">
        {/* Profile Info Columns */}
        <Card hoverable={false} className="lg:col-span-2 flex flex-col gap-6">
          <h2 className="text-base font-semibold text-white tracking-tight">Personal Details</h2>

          {profileSuccess && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium rounded-lg flex items-center gap-2">
              <FiCheck className="text-base shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg flex items-center gap-2">
              <FiAlertCircle className="text-base shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Full Name"
                type="text"
                placeholder="Name"
                {...regProfile('name', { required: 'Name is required' })}
              />
              <InputField
                label="Graduation Year"
                type="number"
                placeholder="2027"
                {...regProfile('graduationYear')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="College Name"
                type="text"
                placeholder="IIT Bombay"
                {...regProfile('college')}
              />
              <InputField
                label="Degree / Course"
                type="text"
                placeholder="B.Tech Computer Science"
                {...regProfile('degree')}
              />
            </div>

            <InputField
              label="Bio"
              type="textarea"
              placeholder="Tell recruiters about yourself..."
              {...regProfile('bio')}
            />

            {/* Social Links */}
            <div className="border-t border-white/[0.04] pt-5 mt-2 flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-white">Social & Portfolio Links</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputField
                  label="GitHub"
                  type="text"
                  placeholder="https://github.com/username"
                  {...regProfile('github')}
                />
                <InputField
                  label="LinkedIn"
                  type="text"
                  placeholder="https://linkedin.com/in/username"
                  {...regProfile('linkedin')}
                />
                <InputField
                  label="Portfolio"
                  type="text"
                  placeholder="https://mywebsite.dev"
                  {...regProfile('portfolio')}
                />
              </div>
            </div>

            {/* Skills Tag Section */}
            <div className="border-t border-white/[0.04] pt-5 mt-2 flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-white">Skills</h3>
              
              {/* Add Skill Field */}
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  placeholder="Add skill (e.g., React)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                />
                <Button size="sm" onClick={handleAddSkill} icon={FiPlus}>Add</Button>
              </div>

              {/* Tags Cloud */}
              <div className="flex flex-wrap gap-2 mt-1 min-h-[40px]">
                {skillsList.length === 0 ? (
                  <span className="text-xs text-dark-500 italic">No skills added yet.</span>
                ) : (
                  skillsList.map((skill, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-1.5 bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold rounded-full flex items-center gap-2 shadow-sm"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="hover:text-white transition-colors focus:outline-none"
                      >
                        <FiX className="text-xs" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="border-t border-white/[0.04] pt-5 mt-2 flex justify-end">
              <Button type="submit" isLoading={isSavingProfile} icon={FiSave}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* Change Password Panel */}
        <Card hoverable={false} className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <FiLock className="text-brand-400 text-lg" />
            <h2 className="text-base font-semibold text-white tracking-tight">Update Password</h2>
          </div>

          {passwordSuccess && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium rounded-lg flex items-center gap-2">
              <FiCheck className="text-base shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg flex items-center gap-2">
              <FiAlertCircle className="text-base shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="flex flex-col gap-5">
            <InputField
              label="Current Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.currentPassword}
              {...regPassword('currentPassword', { required: 'Current password is required' })}
            />

            <InputField
              label="New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.newPassword}
              {...regPassword('newPassword', {
                required: 'New password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters'
                }
              })}
            />

            <InputField
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.confirmNewPassword}
              {...regPassword('confirmNewPassword', {
                required: 'Please confirm your new password',
                validate: (val) => val === newPasswordVal || 'Passwords do not match'
              })}
            />

            <Button type="submit" variant="secondary" className="w-full mt-2" isLoading={isSavingPassword}>
              Change Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
