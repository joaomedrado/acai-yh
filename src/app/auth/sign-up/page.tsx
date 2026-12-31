import { signUpAction } from "@/action/auth/AuthActions";
import { SignUp } from "@/ui/auth/sign-up/SignUp";

const Page = () => <SignUp signUpAction={signUpAction} />;

export default Page;
