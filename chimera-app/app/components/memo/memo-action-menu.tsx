import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  LuEllipsis,
  LuArrowUpFromLine,
  LuArrowDownFromLine,
  LuArchive,
  LuArchiveRestore,
  LuPencilLine,
  LuTrash2,
  LuDelete,
  LuCornerDownLeft,
} from 'react-icons/lu'
import { Button } from '~/components/ui/button-base'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
} from '~/components/ui/dropdown-menu'
import { MEMO_URL } from '~/constants'
import { cn } from 'cn'
import { Memo, MemoStatus } from '~/types/memos'
import { useUserAgentAtom } from '~/lib/global-state'

interface MemoActionMenuProps {
  memo: Memo
  handleMoveMemo: (memo: Memo, isUp: boolean) => void
  handleUpdateMemoStatus: (memo: Memo) => void
  handleDeleteMemo: (memo: Memo) => void
}

export function MemoActionMenu({
  memo,
  handleMoveMemo,
  handleUpdateMemoStatus,
  handleDeleteMemo,
}: MemoActionMenuProps) {
  const userAgent = useUserAgentAtom()
  const { t } = useTranslation()
  const navigate = useNavigate()

  const buttonClassName = cn(
    'flex h-6 w-6 p-0 data-[state=open]:bg-muted',
    'opacity-0 group-hover:opacity-100 group-focus:opacity-100 focus:opacity-100',
    'data-[state=open]:opacity-100',
  )

  const archiveMenu =
    memo.status === MemoStatus.NOMAL
      ? {
          toStatus: MemoStatus.ARCHIVED,
          icon: <LuArchive />,
          caption: t('memo.message.to_archive'),
        }
      : {
          toStatus: MemoStatus.NOMAL,
          icon: <LuArchiveRestore />,
          caption: t('memo.message.un_archive'),
        }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className={buttonClassName} />}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <LuEllipsis />
        <span className="sr-only">Open menu</span>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem
            onClick={(event) => {
              event.stopPropagation() // 親エレメントのアンカータグのクリックイベントをキャンセル
              handleMoveMemo(memo, true)
            }}
          >
            <LuArrowUpFromLine />
            {t('common.message.position_up')}
            <DropdownMenuShortcut>
              {userAgent.modifierKeyIcon + ' ↑'}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(event) => {
              event.stopPropagation() // 親エレメントのアンカータグのクリックイベントをキャンセル
              handleMoveMemo(memo, false)
            }}
          >
            <LuArrowDownFromLine />
            {t('common.message.position_down')}
            <DropdownMenuShortcut>
              {userAgent.modifierKeyIcon + ' ↓'}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={(event) => {
              event.stopPropagation() // 親エレメントのアンカータグのクリックイベントをキャンセル
              handleUpdateMemoStatus({ ...memo, status: archiveMenu.toStatus })
            }}
          >
            {archiveMenu.icon}
            {archiveMenu.caption}
            <DropdownMenuShortcut>
              {userAgent.modifierKeyIcon + ' '}
              <LuCornerDownLeft className="inline" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(event) => {
              event.stopPropagation() // 親エレメントのアンカータグのクリックイベントをキャンセル
              navigate(`${MEMO_URL}/${memo.id}`)
            }}
          >
            <LuPencilLine />
            {t('common.message.edit')}
            <DropdownMenuShortcut>
              <LuCornerDownLeft className="inline" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={(event) => {
              event.stopPropagation() // 親エレメントのアンカータグのクリックイベントをキャンセル
              handleDeleteMemo(memo)
            }}
          >
            <LuTrash2 />
            {t('common.message.delete')}
            <DropdownMenuShortcut>
              {userAgent.modifierKeyIcon + ' '}
              <LuDelete className="inline" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  )
}
