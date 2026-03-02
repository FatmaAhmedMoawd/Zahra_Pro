import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { StatusBadge } from "./StatusBadge";
import { SubscriptionStatus } from "../../types";

describe("StatusBadge", () => {
  it("renders active status correctly", () => {
    render(<StatusBadge status={SubscriptionStatus.Active} />);
    const badge = screen.getByText("نشط");
    expect(badge).toBeInTheDocument();
  });

  it("renders expiring soon status correctly", () => {
    render(<StatusBadge status={SubscriptionStatus.ExpiringSoon} />);
    const badge = screen.getByText("ينتهي قريباً");
    expect(badge).toBeInTheDocument();
  });

  it("renders pending payment status correctly", () => {
    render(<StatusBadge status={SubscriptionStatus.PendingPayment} />);
    const badge = screen.getByText("بانتظار الدفع");
    expect(badge).toBeInTheDocument();
  });

  it("renders expired status correctly", () => {
    render(<StatusBadge status={SubscriptionStatus.Expired} />);
    const badge = screen.getByText("منتهي");
    expect(badge).toBeInTheDocument();
  });

  it("renders cancelled status correctly", () => {
    render(<StatusBadge status={SubscriptionStatus.Cancelled} />);
    const badge = screen.getByText("ملغي");
    expect(badge).toBeInTheDocument();
  });
});
