import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { type User } from '@/types'

export function UserInfo({
  user,
  showEmail = false,
}: {
  user: User
  showEmail?: boolean
}) {
  const getInitials = useInitials()

  return (
    <>
      <Avatar className="h-8 w-8 overflow-hidden rounded-full">
        <AvatarImage src={user.avatar} alt={user.name} />
        {/* use global theme colors instead of fixed neutral tones */}
        <AvatarFallback className="rounded-full bg-primary/10 text-primary dark:bg-primary/20">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>

      <div className="grid flex-1 text-right text-sm leading-tight">
        <span className="truncate font-medium text-foreground">
          {user.name}
        </span>
        {showEmail && (
          <span className="truncate text-xs text-muted-foreground">
            {user.email}
          </span>
        )}
      </div>
    </>
  )
}
