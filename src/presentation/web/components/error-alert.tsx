import { Icon } from "../../components/icon.tsx";

export function ErrorAlert({
  message,
  title,
}: {
  message: string;
  title: string;
}) {
  return (
    <div class="alert" data-variant="destructive" role="alert">
      <Icon name="alert-circle" />
      <h2>{title}</h2>
      <section>{message}</section>
    </div>
  );
}
