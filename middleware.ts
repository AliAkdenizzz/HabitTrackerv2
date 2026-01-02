import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protected routes that require authentication
const protectedRoutes = ["/dashboard", "/sleep", "/book", "/sport", "/swimming", "/vitamin", "/diet", "/history"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    const token = request.cookies.get("auth_token")?.value;

    if (!token) {
      // Redirect to home (auth) page if not authenticated
      return NextResponse.redirect(new URL("/", request.url));
    }

    // Note: JWT verification is done in API routes and client-side hooks
    // Middleware only checks for token presence (Edge Runtime compatible)
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
