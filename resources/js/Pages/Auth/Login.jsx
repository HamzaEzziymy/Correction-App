import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { IoEyeOff } from 'react-icons/io5';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    const [showPassword, setShowPassword] = useState(false);

    const submit = (event) => {
        event.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Connexion" />

            <div className="mb-8">
                <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">
                    ESPACE ACADÉMIQUE
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Connexion
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    Accédez à votre espace de correction des examens.
                </p>
            </div>

            {status && (
                <div
                    role="status"
                    className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel
                        htmlFor="email"
                        value="Adresse e-mail"
                        className="font-semibold text-slate-700 dark:text-slate-200"
                    />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-400"
                        autoComplete="username"
                        isFocused
                        placeholder="nom@exemple.ma"
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <InputLabel
                            htmlFor="password"
                            value="Mot de passe"
                            className="font-semibold text-slate-700 dark:text-slate-200"
                        />
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-sm font-medium text-teal-700 transition hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:text-teal-300 dark:hover:text-teal-200 dark:focus:ring-offset-slate-950"
                            >
                                Mot de passe oublié ?
                            </Link>
                        )}
                    </div>
                    <div className="relative mt-2">
                        <TextInput
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="block w-full rounded-xl border-slate-300 bg-white px-4 py-3 pr-12 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-400"
                            autoComplete="current-password"
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition hover:text-teal-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-600 dark:text-slate-400 dark:hover:text-teal-300"
                            aria-label={
                                showPassword
                                    ? 'Masquer le mot de passe'
                                    : 'Afficher le mot de passe'
                            }
                            aria-pressed={showPassword}
                        >
                            {showPassword ? (
                                <IoEyeOff aria-hidden="true" className="h-5 w-5" />
                            ) : (
                                <FaEye aria-hidden="true" className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <label className="flex items-center gap-2.5 pt-1">
                    <Checkbox
                        name="remember"
                        checked={data.remember}
                        onChange={(event) =>
                            setData('remember', event.target.checked)
                        }
                        className="rounded border-slate-300 text-teal-700 focus:ring-teal-600 dark:border-slate-600 dark:bg-slate-900"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                        Se souvenir de moi
                    </span>
                </label>

                <PrimaryButton
                    className="mt-2 w-full justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold normal-case tracking-normal text-white shadow-sm transition hover:bg-teal-800 focus:bg-teal-800 focus:ring-teal-600 active:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-600 dark:text-white dark:hover:bg-teal-500 dark:focus:bg-teal-500 dark:focus:ring-offset-slate-950"
                    disabled={processing}
                >
                    {processing ? (
                        <span className="flex items-center gap-2">
                            <span
                                aria-hidden="true"
                                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                            />
                            Connexion en cours…
                        </span>
                    ) : (
                        <span className="flex items-center gap-2">
                            Se connecter
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                fill="none"
                                className="h-4 w-4"
                            >
                                <path
                                    d="M4.5 10h11m-4-4 4 4-4 4"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                    )}
                </PrimaryButton>
            </form>

            <div className="mt-8 border-t border-slate-200 pt-5 text-center dark:border-slate-800">
                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Accès réservé aux membres autorisés de la faculté.
                </p>
            </div>
        </GuestLayout>
    );
}
