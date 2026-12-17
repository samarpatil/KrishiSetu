import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageHeader, Page, Button } from "../components/common/ui";
import { request } from "../services";
import { useAsync } from "../hooks/useAsync";
import { tr } from "../i18n";
export default function Login() {
  const { user, login, register } = useAuth(),
    { state } = useLocation();
  const { data } = useAsync(() => request("/health"));
  const [signup, toggle] = useState(false),
    [error, fail] = useState(""),
    [busy, set] = useState(false);
  if (user)
    return <Navigate replace to={state?.from || "/dashboard/" + user.role} />;
  async function submit(values, demo = false) {
    set(true);
    fail("");
    try {
      await (signup && !demo ? register : login)(values);
    } catch (e) {
      fail(e.message);
      set(false);
    }
  }
  return (
    <>
      <PageHeader
        title={tr(signup ? "Create account" : "Sign in")}
        sub="Manage your harvest, purchases and deliveries."
      />
      <Page>
        <div className="card mx-auto max-w-md">
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit(Object.fromEntries(new FormData(e.currentTarget)));
            }}
          >
            {signup && (
              <>
                <label>
                  Name
                  <input required name="name" className="inp" />
                </label>
                <label>
                  Account type
                  <select name="role" className="inp">
                    <option value="buyer">Buyer</option>
                    <option value="farmer">Farmer / FPO</option>
                  </select>
                </label>
              </>
            )}
            <label>
              {tr("Email")}
              <input required type="email" name="email" className="inp" />
            </label>
            <label>
              {tr("Password")}
              <input
                required
                name="password"
                type="password"
                minLength={signup ? 8 : 1}
                placeholder={signup ? "At least 8 characters" : ""}
                className="inp"
              />
            </label>
            {error && (
              <p role="alert" className="text-red-700">
                {error}
              </p>
            )}
            <Button loading={busy}>
              {tr(signup ? "Create account" : "Sign in")}
            </Button>
          </form>
          <button
            className="mt-4 text-field-700 underline"
            onClick={() => {
              toggle(!signup);
              fail("");
            }}
          >
            {signup ? "Already registered? Sign in" : "Create account"}
          </button>
          {data?.local && (
            <div className="mt-5 border-t pt-4">
              <p className="text-sm text-gray-600">Local demo accounts</p>
              <div className="mt-2 flex gap-2 flex-wrap">
                {["buyer", "farmer", "admin"].map((role) => (
                  <Button
                    key={role}
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      submit(
                        {
                          email: role + "@example.test",
                          password: "Harvest123!",
                        },
                        true,
                      )
                    }
                  >
                    {role}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Page>
    </>
  );
}
