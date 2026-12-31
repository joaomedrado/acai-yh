import { IActivation } from "@/infra/api/auth/interface/IActivation";
import { ISignIn } from "@/infra/api/auth/interface/ISignIn";
import { ISignUp } from "@/infra/api/auth/interface/ISignUp";
import { env } from "@/infra/env/Env";

export class AuthService {
    
    postSignIn = (credentials: ISignIn): Promise<Response> => {
        const query = new URLSearchParams({ grant_type : 'password' });

        return fetch(`${env.supabaseUrl}/auth/v1/token?${query}`, {
            method : 'POST',
            headers : {
                "Content-Type": "application/json",
                apikey : env.supabasePublishableKey
            },
            body : JSON.stringify(credentials),
            cache : 'no-store'
        })
    }

    postSignUp = (newUser : ISignUp ) : Promise<Response> => {
        return fetch(`${env.supabaseUrl}/auth/v1/signup`, {
            method : 'POST',
            headers : {
                "Content-Type": "application/json",
                apikey : env.supabasePublishableKey
            },
            body : JSON.stringify(newUser),
            cache : 'no-store'
        })
    }

    postVerifyCode = (activation : IActivation) : Promise<Response> => {
        return fetch(`${env.supabaseUrl}/auth/v1/verify`, {
            method : 'POST',
            headers : {
                "Content-Type": "application/json",
                apikey : env.supabasePublishableKey
            },
            body : JSON.stringify({ type : 'email', ...activation }),
            cache : 'no-store'
        })
    }

    postResendCode = (email : string) : Promise<Response> => {
        return fetch(`${env.supabaseUrl}/auth/v1/resend`, {
            method : 'POST',
            headers : {
                "Content-Type": "application/json",
                apikey : env.supabasePublishableKey
            },
            body : JSON.stringify({ type : 'signup', email }),
            cache : 'no-store'
        })
    }

    postSignOut = (accessToken : string) : Promise<Response> => {
        const query = new URLSearchParams({ scope : 'global' });

        return fetch(`${env.supabaseUrl}/auth/v1/logout?${query}`, {
            method : 'POST',
             headers : {
                Authorization : `Bearer ${accessToken}`,
                apikey : env.supabasePublishableKey
            },
            cache : 'no-store'
        })
    }

    postRefreshToken = (refreshToken : string) : Promise<Response> => {
        const query = new URLSearchParams({ grant_type : 'refresh_token' });

        return fetch(`${env.supabaseUrl}/auth/v1/token?${query}`, {
            method : 'POST',
            headers : {
                "Content-Type": "application/json",
                apikey : env.supabasePublishableKey
            },
            body : JSON.stringify({refresh_token : refreshToken}),
            cache : 'no-store'
        })
    }
}

export const authService = new AuthService();