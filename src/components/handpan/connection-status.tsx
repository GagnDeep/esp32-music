import { Badge } from "@/components/ui/badge";

interface ConnectionStatusProps {
  status: "connecting" | "online" | "offline";
}

export function ConnectionStatus({ status }: ConnectionStatusProps) {
  const getStatusColor = (s: string) => {
    switch (s) {
      case "online":
        return "bg-green-500 hover:bg-green-600";
      case "connecting":
        return "bg-yellow-500 hover:bg-yellow-600";
      case "offline":
      default:
        return "bg-red-500 hover:bg-red-600";
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <Badge className={`${getStatusColor(status)} text-white transition-colors duration-300`}>
        {status.toUpperCase()}
      </Badge>
    </div>
  );
}
