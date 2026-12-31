import { signInAction } from "@/action/auth/AuthActions";
import { SignIn } from "@/ui/auth/sign-in/SignIn";

const Page = () => <SignIn signInAction={signInAction} />;

export default Page;
