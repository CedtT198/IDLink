import { ErrorPage } from "./ErrorPage";

export function NotFound() {
    return (
        <ErrorPage
            code="404"
            title="This page does not exist"
            message="Sorry, we couldn't find the resources you're looking for."
        />
    );
}