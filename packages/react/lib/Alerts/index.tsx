import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '@junipero/core';

import type { AlertVariant } from '../Alert/context';
import { useAlerts } from '../AlertsControl/context';
import * as Alert from '../Alert';

export declare interface AlertsProps extends ComponentPropsWithRef<'div'> {
  icons?: Partial<Record<AlertVariant, ReactNode>>;
}

const Alerts = ({ className, icons, ...rest }: AlertsProps) => {
  const { alerts, dismiss } = useAlerts();

  return (
    <div
      data-slot="alerts"
      { ...rest }
      className={classNames('j-alerts', 'flex flex-col gap-2', className)}
    >
      { alerts.map((alert, i) => {
        const {
          id = i,
          content,
          dismissible = true,
          duration,
          icon,
          lifespan,
          title,
          type,
          variant = type ?? 'default',
          onDismiss,
          ...alertProps
        } = alert;

        return (
          <Alert.Root
            key={id}
            { ...alertProps }
            index={id}
            variant={variant}
            lifespan={duration ?? lifespan}
            onDismiss={index => {
              dismiss(alert);
              onDismiss?.(index);
            }}
          >
            { icon !== false && (
              <Alert.Icon>
                { icon ?? icons?.[variant] ?? icons?.default }
              </Alert.Icon>
            ) }
            { title && <Alert.Title>{ title }</Alert.Title> }
            { content && <Alert.Description>{ content }</Alert.Description> }
            { dismissible && <Alert.Close /> }
          </Alert.Root>
        );
      }) }
    </div>
  );
};

Alerts.displayName = 'Alerts';

export default Alerts;
