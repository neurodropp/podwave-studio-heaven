import { Input } from "@/components/ui/input";
import { Loader2, CircleCheck, CircleX } from "lucide-react";

interface SignUpFormFieldsProps {
  formData: {
    email: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isCheckingUsername: boolean;
  isUsernameAvailable: boolean | null;
  isCheckingEmail: boolean;
  isEmailAvailable: boolean | null;
}

export const SignUpFormFields = ({
  formData,
  handleChange,
  isCheckingUsername,
  isUsernameAvailable,
  isCheckingEmail,
  isEmailAvailable,
}: SignUpFormFieldsProps) => {
  const passwordsMatch = formData.password && formData.confirmPassword && 
    formData.password === formData.confirmPassword;

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="firstName" className="text-sm font-medium text-zinc-700">
            First Name
          </label>
          <Input
            id="firstName"
            name="firstName"
            type="text"
            required
            value={formData.firstName}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="lastName" className="text-sm font-medium text-zinc-700">
            Last Name
          </label>
          <Input
            id="lastName"
            name="lastName"
            type="text"
            required
            value={formData.lastName}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="username" className="text-sm font-medium text-zinc-700">
          Username
        </label>
        <div className="relative">
          <Input
            id="username"
            name="username"
            type="text"
            required
            value={formData.username}
            onChange={handleChange}
            className="pr-10"
          />
          {formData.username.length >= 3 && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isCheckingUsername ? (
                <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
              ) : isUsernameAvailable ? (
                <CircleCheck className="h-4 w-4 text-green-500" />
              ) : (
                <CircleX className="h-4 w-4 text-red-500" />
              )}
            </div>
          )}
        </div>
        <p className="text-xs text-zinc-500">Must be at least 3 characters long</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-zinc-700">
          Email
        </label>
        <div className="relative">
          <Input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="pr-10"
          />
          {formData.email.includes('@') && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isCheckingEmail ? (
                <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
              ) : isEmailAvailable ? (
                <CircleCheck className="h-4 w-4 text-green-500" />
              ) : (
                <CircleX className="h-4 w-4 text-red-500" />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-zinc-700">
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          value={formData.password}
          onChange={handleChange}
        />
        <p className="text-xs text-zinc-500">Must be at least 6 characters long</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="confirmPassword" className="text-sm font-medium text-zinc-700">
          Confirm Password
        </label>
        <div className="relative">
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            className="pr-10"
          />
          {formData.confirmPassword && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {passwordsMatch ? (
                <CircleCheck className="h-4 w-4 text-green-500" />
              ) : (
                <CircleX className="h-4 w-4 text-red-500" />
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};