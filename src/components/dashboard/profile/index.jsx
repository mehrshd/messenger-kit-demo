
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { MessengerApiError } from "messenger-kit/client";

import Mobile from "./mobile";
import Tablet from "./tablet";
import PC from "./pc";

import Loading from "../../../core/design/loading";
import Notification from "../../../core/design/notification";
import getProfile from "../../../core/services/api/dashboard/profile.ts";

export default function Profile() {
  const navigate = useNavigate();

  const {
    data,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    select: (response) => response.data,
    retry: false,
  });

  const isUnauthorized =
    error instanceof MessengerApiError &&
    [401, 403].includes(error.status);

  useEffect(() => {
    if (isUnauthorized) {
      navigate("/login", { replace: true });
    }
  }, [isUnauthorized, navigate]);

  if (isPending) {
    return <Loading />;
  }

  if (isUnauthorized) {
    return null;
  }

  if (isError) {
    return (
      <main className="min-h-screen bg-[#060b14] text-white flex items-center justify-center">
        <Notification
          message={error.message || "Failed to load profile."}
          type="error"
        />
      </main>
    );
  }

  return (
    <main className="h-screen bg-[#060b14] text-white">
      {/* Mobile */}
      <div className="block md:hidden">
        <Mobile user={data} />
      </div>‍

      {/* Tablet */}
      <div className="hidden md:block lg:hidden">
        <Tablet user={data} />
      </div>

      {/* PC */}
      <div className="hidden lg:block h-screen">
        <PC user={data} />
      </div>
    </main>
  );
}