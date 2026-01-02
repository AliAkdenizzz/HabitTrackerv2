import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

// Protected routes that require authentication
const protectedRoutes = ["/dashboard", "/sleep", "/book", "/sport", "/swimming", "/vitamin", "/diet", "/history"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip auth in development mode
  if (process.env.NODE_ENV === "development") {
    return NextResponse.next();
  }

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

    // Verify token
    const user = verifyToken(token);

    if (!user) {
      // Invalid token, redirect to home
      const response = NextResponse.redirect(new URL("/", request.url));
      response.cookies.delete("auth_token");
      return response;
    }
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
