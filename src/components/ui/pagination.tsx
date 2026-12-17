import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav role="navigation" aria-label="分页" data-slot="pagination" className={cn("mx-auto flex w-full justify-center", className)} {...props} />
}
function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex items-center gap-1.5", className)} {...props} />
}
function PaginationItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" className={className} {...props} />
}
type PaginationLinkProps = { isActive?: boolean } & React.ComponentProps<"button">
function PaginationLink({ className, isActive, ...props }: PaginationLinkProps) {
  return (
    <button type="button" data-slot="pagination-link" aria-current={isActive ? "page" : undefined}
      className={cn("inline-flex size-9 items-center justify-center rounded-full border text-xs font-medium transition duration-300 disabled:pointer-events-none disabled:opacity-35",
        isActive ? "border-transparent bg-gradient-to-br from-rose-light to-rose text-white shadow-rose-soft" : "border-border/70 text-muted-foreground hover:border-rose/60 hover:text-rose", className)} {...props} />
  )
}
function PaginationPrevious({ className, ...props }: React.ComponentProps<"button">) {
  return <PaginationLink aria-label="上一页" className={className} {...props}><ChevronLeft className="size-4" /></PaginationLink>
}
function PaginationNext({ className, children, ...props }: React.ComponentProps<"button">) {
  return <PaginationLink aria-label="下一页" className={className} {...props}>{children ?? <ChevronRight className="size-4" />}</PaginationLink>
}
function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return <span aria-hidden data-slot="pagination-ellipsis" className={cn("inline-flex size-9 items-center justify-center text-xs text-muted-foreground/50", className)} {...props}>…</span>
}
export { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis }
