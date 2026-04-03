"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, ChevronRight, Info, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border border-border/70 bg-card/80 p-5">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function ComponentsShowcase() {
  const [sliderValue, setSliderValue] = useState([45]);
  const [enableEmail, setEnableEmail] = useState(true);
  const [progressValue] = useState(68);

  return (
    <div className="space-y-6">
      <Section title="Buttons / Badge / Avatar / Alert" description="가장 자주 쓰는 액션과 상태 표시 컴포넌트입니다.">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button
            variant="outline"
            onClick={() => toast.success("토스트 알림이 표시되었습니다.")}
          >
            Toast
          </Button>
          <Badge>new</Badge>
          <Badge variant="secondary">beta</Badge>
          <Avatar>
            <AvatarFallback>BC</AvatarFallback>
          </Avatar>
        </div>
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>공통 알림 영역</AlertTitle>
          <AlertDescription>서버 상태, 공지, 에러 메시지 등을 이 패턴으로 일관되게 노출합니다.</AlertDescription>
        </Alert>
      </Section>

      <Section title="Form Controls" description="입력/선택/설정 컴포넌트 조합 예시입니다.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input id="title" placeholder="제목을 입력하세요." />
          </div>
          <div className="space-y-2">
            <Label>우선순위</Label>
            <Select defaultValue="medium">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="우선순위 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="desc">설명</Label>
          <Textarea id="desc" placeholder="상세 설명을 입력하세요." />
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Checkbox defaultChecked id="terms" />
            <Label htmlFor="terms">약관 동의</Label>
          </div>
          <RadioGroup defaultValue="public" className="flex gap-4">
            <div className="flex items-center gap-2">
              <RadioGroupItem id="public" value="public" />
              <Label htmlFor="public">Public</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem id="private" value="private" />
              <Label htmlFor="private">Private</Label>
            </div>
          </RadioGroup>
          <div className="flex items-center gap-2">
            <Switch checked={enableEmail} onCheckedChange={setEnableEmail} />
            <span className="text-sm text-muted-foreground">이메일 알림</span>
          </div>
        </div>
        <div className="space-y-2">
          <Label>만족도: {sliderValue[0]}</Label>
          <Slider
            value={sliderValue}
            onValueChange={(value) => setSliderValue(Array.isArray(value) ? [...value] : [value])}
            max={100}
            step={1}
          />
        </div>
      </Section>

      <Section title="Popup / Overlay" description="Modal, Confirm, Side panel, Drawer, Popover, Tooltip, ContextMenu 데모입니다.">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>Dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>프로젝트 생성</DialogTitle>
                <DialogDescription>새 프로젝트를 생성하기 위한 기본 설정입니다.</DialogDescription>
              </DialogHeader>
              <DialogFooter showCloseButton>
                <Button>생성하기</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>Confirm</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>정말 삭제할까요?</AlertDialogTitle>
                <AlertDialogDescription>삭제 후에는 복구할 수 없습니다.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>취소</AlertDialogCancel>
                <AlertDialogAction>삭제</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>Sheet</SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>설정 패널</SheetTitle>
                <SheetDescription>사이드 패널에서 빠르게 설정을 바꿀 수 있습니다.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>

          <Drawer>
            <DrawerTrigger className="inline-flex h-8 items-center justify-center rounded-lg border border-input bg-background px-2.5 text-sm hover:bg-muted">
              Drawer
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>모바일 액션</DrawerTitle>
                <DrawerDescription>모바일에서 하단 시트 UX로 활용합니다.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <Button>확인</Button>
                <DrawerClose className="inline-flex h-8 items-center justify-center rounded-lg border border-input bg-background px-2.5 text-sm hover:bg-muted">
                  닫기
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>

          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>Popover</PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>빠른 도움말</PopoverTitle>
                <PopoverDescription>페이지를 벗어나지 않고 컨텍스트 정보를 제공합니다.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>Dropdown</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>새 문서</DropdownMenuItem>
              <DropdownMenuItem>복제</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">삭제</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger render={<Button variant="outline">Tooltip</Button>} />
            <TooltipContent>호버 시 짧은 안내를 표시합니다.</TooltipContent>
          </Tooltip>

          <HoverCard>
            <HoverCardTrigger render={<Button variant="outline">Hover Card</Button>} />
            <HoverCardContent>
              공통 컴포넌트 문서를 링크하거나 작성자 프로필을 보여줄 수 있습니다.
            </HoverCardContent>
          </HoverCard>
        </div>
        <ContextMenu>
          <ContextMenuTrigger className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            우클릭해서 Context Menu를 열어보세요.
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>이름 변경</ContextMenuItem>
            <ContextMenuItem>복제</ContextMenuItem>
            <ContextMenuItem variant="destructive">삭제</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Section>

      <Section title="Navigation" description="Breadcrumb, Menubar, Navigation Menu, Pagination 예시입니다.">
        <div className="space-y-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/components">Components</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Showcase</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>New</MenubarItem>
                <MenubarItem>Save</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>Edit</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>Undo</MenubarItem>
                <MenubarItem>Redo</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>

          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href="/components">Component Library</NavigationMenuLink>
                  <NavigationMenuLink href="/login">Auth Templates</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/" className="px-2.5 py-2">
                  Landing
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#" isActive>
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#">2</PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </Section>

      <Section title="Data Display" description="Table, Progress, Tabs, Accordion, Skeleton, Resizable, Scroll 영역 데모입니다.">
        <div className="space-y-4">
          <Progress value={progressValue} />

          <Tabs defaultValue="table">
            <TabsList>
              <TabsTrigger value="table">Table</TabsTrigger>
              <TabsTrigger value="accordion">Accordion</TabsTrigger>
              <TabsTrigger value="skeleton">Skeleton</TabsTrigger>
            </TabsList>
            <TabsContent value="table">
              <Table>
                <TableCaption>프로젝트 상태 테이블</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>이름</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead>담당자</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Auth Revamp</TableCell>
                    <TableCell>
                      <Badge variant="secondary">In Progress</Badge>
                    </TableCell>
                    <TableCell>Alex</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Design System</TableCell>
                    <TableCell>
                      <Badge>Done</Badge>
                    </TableCell>
                    <TableCell>Min</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="accordion">
              <Accordion defaultValue={["item-1"]}>
                <AccordionItem value="item-1">
                  <AccordionTrigger>왜 공통 컴포넌트가 중요한가요?</AccordionTrigger>
                  <AccordionContent>스타일 일관성과 개발 속도, 유지보수성을 동시에 높일 수 있습니다.</AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>확장 전략은?</AccordionTrigger>
                  <AccordionContent>기능 단위로 compose하고 토큰/패턴을 중앙화하는 방식이 유리합니다.</AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>
            <TabsContent value="skeleton">
              <div className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </TabsContent>
          </Tabs>

          <ResizablePanelGroup orientation="horizontal" className="min-h-36 rounded-lg border">
            <ResizablePanel defaultSize={40} className="p-3">
              <p className="text-sm font-medium">Left Panel</p>
              <p className="text-xs text-muted-foreground">문서 트리나 필터 패널에 활용</p>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={60} className="p-3">
              <ScrollArea className="h-28 pr-2">
                <p className="text-sm font-medium">Right Panel</p>
                <p className="text-xs text-muted-foreground">
                  긴 리스트나 로그를 스크롤 영역으로 분리할 수 있습니다.
                </p>
                <Separator className="my-2" />
                <ul className="space-y-2 text-xs">
                  <li className="flex items-center gap-2">
                    <Bell className="size-3.5" /> Notification stream
                  </li>
                  <li className="flex items-center gap-2">
                    <Settings className="size-3.5" /> Settings activity
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="size-3.5" /> User event timeline
                  </li>
                </ul>
              </ScrollArea>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </Section>
    </div>
  );
}
