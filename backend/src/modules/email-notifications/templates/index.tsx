import { ReactNode } from 'react'
import { MedusaError } from '@medusajs/framework/utils'
import { InviteUserEmail, INVITE_USER, isInviteUserData } from './invite-user'
import { OrderPlacedTemplate, ORDER_PLACED, isOrderPlacedTemplateData } from './order-placed'
import { NewOrderAlertTemplate, NEW_ORDER_ALERT, isNewOrderAlertData } from './new-order-alert'
import { OrderShippedTemplate, ORDER_SHIPPED, isOrderShippedTemplateData } from './order-shipped'
import { OrderPackedTemplate, ORDER_PACKED, isOrderPackedTemplateData } from './order-packed'
import { ContactMessageTemplate, CONTACT_MESSAGE, isContactMessageData } from './contact-message'

export const EmailTemplates = {
  INVITE_USER,
  ORDER_PLACED,
  NEW_ORDER_ALERT,
  ORDER_SHIPPED,
  ORDER_PACKED,
  CONTACT_MESSAGE
} as const

export type EmailTemplateType = keyof typeof EmailTemplates

export function generateEmailTemplate(templateKey: string, data: unknown): ReactNode {
  switch (templateKey) {
    case EmailTemplates.INVITE_USER:
      if (!isInviteUserData(data)) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Invalid data for template "${EmailTemplates.INVITE_USER}"`
        )
      }
      return <InviteUserEmail {...data} />

    case EmailTemplates.ORDER_PLACED:
      if (!isOrderPlacedTemplateData(data)) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Invalid data for template "${EmailTemplates.ORDER_PLACED}"`
        )
      }
      return <OrderPlacedTemplate {...data} />

    case EmailTemplates.NEW_ORDER_ALERT:
      if (!isNewOrderAlertData(data)) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Invalid data for template "${EmailTemplates.NEW_ORDER_ALERT}"`
        )
      }
      return <NewOrderAlertTemplate {...data} />

    case EmailTemplates.ORDER_SHIPPED:
      if (!isOrderShippedTemplateData(data)) {
        throw new MedusaError(MedusaError.Types.INVALID_DATA, `Invalid data for template "${EmailTemplates.ORDER_SHIPPED}"`)
      }
      return <OrderShippedTemplate {...data} />

    case EmailTemplates.ORDER_PACKED:
      if (!isOrderPackedTemplateData(data)) {
        throw new MedusaError(MedusaError.Types.INVALID_DATA, `Invalid data for template "${EmailTemplates.ORDER_PACKED}"`)
      }
      return <OrderPackedTemplate {...data} />

    case EmailTemplates.CONTACT_MESSAGE:
      if (!isContactMessageData(data)) {
        throw new MedusaError(MedusaError.Types.INVALID_DATA, `Invalid data for template "${EmailTemplates.CONTACT_MESSAGE}"`)
      }
      return <ContactMessageTemplate {...data} />

    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Unknown template key: "${templateKey}"`
      )
  }
}

export { InviteUserEmail, OrderPlacedTemplate, NewOrderAlertTemplate, OrderShippedTemplate, ContactMessageTemplate }
