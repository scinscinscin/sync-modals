import { useState } from "react";

export interface UseModalReturnType<PropsType, OpenedProps, ExitOptions> {
  Portal: (props: PropsType) => React.ReactNode;
  open: (
    openedProps: OpenedProps
  ) => Promise<{ status: "cancelled"; result: undefined } | { status: "exited"; result: ExitOptions }>;
}

export function useModal<PropsType, OpenedProps, ExitOptions>(
  ModalComponent: (props: ModalProps<PropsType, OpenedProps, ExitOptions>) => React.ReactNode
): UseModalReturnType<PropsType, OpenedProps, ExitOptions> {
  type ResultType = { status: "cancelled"; result: undefined } | { status: "exited"; result: ExitOptions };
  const [exitHandler, setExitHandler] = useState<null | ((info: ResultType) => void)>(null);
  const [openedProps, setOpenedProps] = useState<OpenedProps | undefined>(undefined);

  async function open(_openedProps: OpenedProps): Promise<ResultType> {
    setOpenedProps(_openedProps);
    return new Promise<ResultType>((resolve) => {
      setExitHandler(() => (info: ResultType) => (resolve(info), setExitHandler(null), setOpenedProps(undefined)));
    });
  }

  const noop = () => {};
  const controller: ModalController<ExitOptions> = {
    isOpen: exitHandler !== null,
    cancel: () => (exitHandler ?? noop)({ status: "cancelled", result: undefined }),
    exit: (options) => (exitHandler ?? noop)({ status: "exited", result: options }),
  };

  function Portal(props: PropsType): React.ReactNode {
    if (openedProps === undefined) return null;
    return <ModalComponent props={props} openedProps={openedProps} controller={controller} />;
  }

  return { Portal, open };
}

export interface ModalController<ExitOptions> {
  isOpen: boolean;
  cancel: () => void;
  exit: (options: ExitOptions) => void;
}

export interface ModalProps<PropsType, OpenedProps, ExitOptions> {
  props: PropsType;
  openedProps: OpenedProps;
  controller: ModalController<ExitOptions>;
}
