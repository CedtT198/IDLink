import { Navigate, Route, Routes } from "react-router-dom";
import { Login } from "@/pages/auth/Login";
import { Register } from "@/pages/auth/Register";
import { RequireLoginChallenge } from "./components/login/RequireLoginChallenge";
import { Callback } from "./pages/auth/Callback";
import { RequireSearchParams } from "./components/login/RequireSearchParams";
import { GetAuthorization } from "./pages/auth/GetAuthorization";

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<GetAuthorization />} />
            <Route path="/auth" element={
                <RequireLoginChallenge><Login/></RequireLoginChallenge>
            } />
            {/* <Route path="/login" element={<GetAuthorization />} /> */}
            <Route path="/login-callback" element={
                <RequireSearchParams params={['code']} route="/login">
                    <Callback/>
                </RequireSearchParams>
            } />

            <Route path="/register" element={
                <RequireLoginChallenge><Register/></RequireLoginChallenge>
            } />

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}
