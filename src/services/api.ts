// services/api.ts
const apiUrl = import.meta.env.VITE_API_BASE_URL;

type VerifyResponse = {
  success: boolean;
  message: string;
  data?: {
    userData?: {
      name?: string;
      [key: string]: any;
    };
    [key: string]: any;
  };
};

export const api = {
  async verifyOrder(params: { orderId?: string; orderCode?: string }): Promise<VerifyResponse> {
    try {
      const res = await fetch(`${apiUrl}/orders/exit-qr-code`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
      });

      const responseData = await res.json();

      if (res.status === 200) {
        // Check success field from response
        if (responseData.success === false) {
          return {
            success: false,
            message: responseData.message || "Order validation failed",
          };
        }
        return {
          success: true,
          message: responseData.message || "Order Validated Successfully",
          data: responseData,
        };
      } else if (res.status === 400) {
        return {
          success: false,
          message: responseData.message || "Invalid order",
        };
      } else if (res.status === 500) {
        return {
          success: false,
          message: "500 Application Error",
        };
      } else {
        return {
          success: false,
          message: responseData.message || "Order not found",
        };
      }
    } catch (err: any) {
      return {
        success: false,
        message: "Failed to connect to server",
      };
    }
  },
};
