import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const userSchema = z.object({
  username: z.string().trim().min(1, "Enter a username."),
  email: z.string().trim().email("Enter a valid email address."),
  phonenumber: z
    .string()
    .trim()
    .regex(/^[0-9]{7,15}$/, "Enter a phone number with 7 to 15 digits."),
});

const UserForm = ({ user, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: user?.username ?? "",
      email: user?.email ?? "",
      phonenumber: user?.phonenumber ?? "",
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5"
    >
      <h2 className="mb-4 text-lg font-semibold text-[#203b5e]">
        {user ? "Edit user" : "Add a user"}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Username
          <input
            {...register("username")}
            aria-invalid={Boolean(errors.username)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {errors.username && (
            <span role="alert" className="mt-1 block text-sm text-red-700">
              {errors.username.message}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Email
          <input
            type="email"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {errors.email && (
            <span role="alert" className="mt-1 block text-sm text-red-700">
              {errors.email.message}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Phone number
          <input
            type="tel"
            {...register("phonenumber")}
            aria-invalid={Boolean(errors.phonenumber)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {errors.phonenumber && (
            <span role="alert" className="mt-1 block text-sm text-red-700">
              {errors.phonenumber.message}
            </span>
          )}
        </label>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-[#203b5e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#315a89] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : user ? "Save changes" : "Add user"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default UserForm;