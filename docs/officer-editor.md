# Officer editor

Apply these additions to the current Supabase-enabled main branch with the mentors migration installed. Keep the existing mentor self-service flow separate.

The officer function uses its own password check with gateway JWT verification disabled in supabase/config.jsonc. The function authenticates every data request itself. In Supabase Edge Function secrets set ADMIN_ORIGIN to the exact production origin without a trailing slash and ADMIN_PASSWORD to a unique random password of at least 24 characters generated in a password manager. Share it only with trusted officers. Rotate when access changes. The service role key stays inside the function. Never set public environment variables for either secret.

Deploy with `supabase functions deploy officer` on the linked project. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY on the website and rebuild. Confirm the existing mentors database webhook triggers a successful site rebuild.

Visit /admin directly. Test an incorrect password and then edit a test profile. Confirm it appears after rebuild. Lock the editor after use. Every password holder can see private profiles and change mentor sign-in addresses. The shared credential provides no individual attribution. Configure request throttling at the gateway before rollout.

Run `deno test supabase/functions/officer/index.test.js` for the mocked authorization and conflict checks.
