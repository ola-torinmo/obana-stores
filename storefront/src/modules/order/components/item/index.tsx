import { HttpTypes } from "@medusajs/types"
import { Table, Text } from "@medusajs/ui"
import {
  getGiftBoxId,
  getGiftBoxMessage,
  getGiftMessage,
  isGiftBoxPackaging,
} from "@lib/util/gift-box"

import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
}

const Item = ({ item }: ItemProps) => {
  return (
    <Table.Row className="w-full bg-obana-cream" data-testid="product-row">
      <Table.Cell className="!pl-0 p-4 w-24">
        <div className="flex w-16">
          <Thumbnail thumbnail={item.thumbnail} size="square" />
        </div>
      </Table.Cell>

      <Table.Cell className="text-left">
        <Text
          className="txt-medium-plus text-ui-fg-base"
          data-testid="product-name"
        >
          {item.title}
        </Text>
        {item.variant && (
          <LineItemOptions variant={item.variant} data-testid="product-variant" />
        )}
        {getGiftBoxId(item) && (
          <p className="text-small-regular text-ui-fg-subtle">
            Part of your custom gift box
            {isGiftBoxPackaging(item) ? " (packaging)" : ""}
          </p>
        )}
        {(getGiftMessage(item) || getGiftBoxMessage(item)) && (
          <p
            className="text-small-regular text-ui-fg-subtle whitespace-pre-line break-words"
            data-testid="order-item-gift-message"
          >
            <span className="font-semibold">Gift message:</span>{" "}
            {getGiftMessage(item) || getGiftBoxMessage(item)}
          </p>
        )}
      </Table.Cell>

      <Table.Cell className="!pr-0">
        <span className="!pr-0 flex flex-col items-end h-full justify-center">
          <span className="flex gap-x-1 ">
            <Text className="text-ui-fg-muted">
              <span data-testid="product-quantity">{item.quantity}</span>x{" "}
            </Text>
            <LineItemUnitPrice item={item} style="tight" />
          </span>

          <LineItemPrice item={item} style="tight" />
        </span>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
