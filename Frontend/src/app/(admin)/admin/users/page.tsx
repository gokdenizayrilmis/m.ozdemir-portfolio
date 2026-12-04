'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminUserService } from '@/services';
import { AdminUser } from '@/types';
import AdminLoadError from '@/components/admin/AdminLoadError';
import AdminTableSkeleton from '@/components/admin/AdminTableSkeleton';
import { useAdminToast } from '@/components/admin/AdminToast';
import { formatTurkishDate } from '@/utils/date';
import { AlertCircle, Loader2, ShieldCheck, UserPlus, Users } from 'lucide-react';

const MIN_PASSWORD_LENGTH = 12;
// bcrypt only uses the first 72 bytes of a password; the API rejects longer ones.
const MAX_PASSWORD_BYTES = 72;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClassName =
  'w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20';

export default function AdminUsersPage() {
  const { showToast } = useAdminToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const res = await adminUserService.getAll();
    if (res.isSuccess && res.data) {
      setUsers(res.data);
      setLoadError(false);
    } else {
      setLoadError(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const validate = (): string | null => {
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      return 'Lütfen tüm alanları doldurunuz.';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      return 'Geçerli bir e-posta adresi giriniz.';
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalıdır.`;
    }
    if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
      return 'Şifre çok uzun (en fazla 72 bayt).';
    }
    if (password !== confirmPassword) {
      return 'Şifre ve tekrar alanı birbiriyle eşleşmiyor.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    setFormError(error);
    if (error) return;

    setSaving(true);
    const res = await adminUserService.create({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
    });
    setSaving(false);

    if (res.isSuccess) {
      showToast('Yeni yönetici hesabı oluşturuldu.', 'success');
      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      void loadUsers();
    } else {
      setFormError(res.message || 'Yönetici oluşturulamadı.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-600">
          Erişim Yönetimi
        </span>
        <h1 className="text-2xl font-heading font-bold tracking-tight tabular-nums text-slate-900 mt-1">
          Yönetici Hesapları {loading || loadError ? '' : `(${users.length})`}
        </h1>
        <p className="text-xs text-slate-500">
          Yönetim paneline giriş yetkisi olan hesaplar. Yeni hesaplar tam yönetici yetkisiyle
          oluşturulur; yalnızca güvendiğiniz kişiler için hesap açın.
        </p>
      </div>

      {loadError ? (
        <AdminLoadError onRetry={() => void loadUsers()} retrying={loading} />
      ) : loading ? (
        <AdminTableSkeleton rows={2} columns={4} />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="py-3 px-4 text-start font-semibold">Ad Soyad</th>
                <th scope="col" className="py-3 px-4 text-start font-semibold">E-posta</th>
                <th scope="col" className="py-3 px-4 text-start font-semibold">Rol</th>
                <th scope="col" className="py-3 px-4 text-start font-semibold">Oluşturulma</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-4 text-center text-slate-500">
                    Kayıtlı yönetici bulunamadı.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">{user.fullName}</td>
                    <td className="py-3 px-4 text-slate-700" dir="ltr">
                      {user.email}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                        <ShieldCheck className="w-3 h-3" />
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums">
                      {formatTurkishDate(user.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5 text-xs"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading font-bold tracking-tight text-slate-900 text-base">
              Yeni Yönetici Ekle
            </h2>
            <p className="text-slate-500">
              Şifre en az {MIN_PASSWORD_LENGTH} karakter olmalıdır. Hesap sahibi ilk girişten sonra
              şifresini Ayarlar → Güvenlik bölümünden değiştirebilir.
            </p>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border flex items-center gap-2 bg-rose-50 border-rose-200 text-rose-700"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-medium">{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="admin-full-name" className="block font-semibold text-slate-700 mb-1">
              Ad Soyad <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-full-name"
              type="text"
              autoComplete="off"
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="admin-email" className="block font-semibold text-slate-700 mb-1">
              E-posta <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="off"
              dir="ltr"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block font-semibold text-slate-700 mb-1">
              Şifre <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={`En az ${MIN_PASSWORD_LENGTH} karakter`}
              className={inputClassName}
            />
          </div>
          <div>
            <label
              htmlFor="admin-password-confirm"
              className="block font-semibold text-slate-700 mb-1"
            >
              Şifre Tekrar <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-password-confirm"
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Şifreyi doğrulayın"
              className={inputClassName}
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white rounded-xl font-semibold text-xs shadow-xs transition inline-flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Oluşturuluyor...</span>
              </>
            ) : (
              <>
                <Users className="w-4 h-4" />
                <span>Yöneticiyi Oluştur</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
