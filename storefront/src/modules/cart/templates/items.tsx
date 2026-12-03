import { Fragment } from "react"
import repeat from "@lib/util/repeat"
import { groupLineItems } from "@lib/util/gift-box"
import GiftBoxHeader from "@modules/cart/components/gift-box-header"
import { HttpTypes } from "@medusajs/types"
import { Heading, Table } from "@medusajs/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  items?: HttpTypes.StoreCartLineItem[]
}

const ItemsTemplate = ({ items }: ItemsTemplateProps) => {
  return (
    <div>
      <div className="pb-3 flex items-center">
        <Heading className="text-[2rem] leading-[2.75rem]">Your basket</Heading>
      </div>
      <Table>
        <Table.Header className="border-t-0 [&_tr]:!bg-obana-cream">
          <Table.Row className="text-ui-fg-subtle txt-medium-plus !bg-obana-cream">
            <Table.HeaderCell className="!pl-0">Item</Table.HeaderCell>
            <Table.HeaderCell></Table.HeaderCell>
            <Table.HeaderCell>Quantity</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell">
              Price
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 text-right">
              Total
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items
            ? (() => {
                const sorted = [...items].sort((a, b) =>
                  (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                )
                const { boxes, standalone } = groupLineItems(sorted)
                return (
                  <>
                    {boxes.map((box, i) => (
                      <Fragment key={box.boxId}>
                        <GiftBoxHeader
                          index={i}
                          message={box.message}
                          itemCount={box.items.length}
                          colSpan={5}
                        />
                        {box.items.map((item) => (
                          <Item key={item.id} item={item} />
                        ))}
                      </Fragment>
                    ))}
                    {standalone.map((item) => (
                      <Item key={item.id} item={item} />
                    ))}
                  </>
                )
              })()
            : repeat(5).map((i) => {
                return <SkeletonLineItem key={i} />
              })}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate
