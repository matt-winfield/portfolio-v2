import type { ComponentType, SVGProps } from "react";

import AmazonWebServicesIcon from "@/icons/amazonwebservices.svg?react";
import AngularIcon from "@/icons/angular.svg?react";
import CSharpIcon from "@/icons/csharp.svg?react";
import CSSIcon from "@/icons/css3.svg?react";
import DockerIcon from "@/icons/docker.svg?react";
import GitIcon from "@/icons/git.svg?react";
import GithubActionsIcon from "@/icons/githubactions.svg?react";
import GoogleCloudIcon from "@/icons/googlecloud.svg?react";
import HTMLIcon from "@/icons/html5.svg?react";
import JavaScriptIcon from "@/icons/javascript.svg?react";
import MicrosoftIcon from "@/icons/microsoft.svg?react";
import AzureIcon from "@/icons/microsoftazure.svg?react";
import MySQLIcon from "@/icons/mysql.svg?react";
import NextJSIcon from "@/icons/nextdotjs.svg?react";
import PostgresIcon from "@/icons/postgresql.svg?react";
import PrismaIcon from "@/icons/prisma.svg?react";
import ProgressiveWebAppsIcon from "@/icons/pwa.svg?react";
import ReactIcon from "@/icons/react.svg?react";
import ReduxIcon from "@/icons/redux.svg?react";
import RemixIcon from "@/icons/remix.svg?react";
import SQLiteIcon from "@/icons/sqlite.svg?react";
import StyledComponentsIcon from "@/icons/styledcomponents.svg?react";
import TailwindIcon from "@/icons/tailwindcss.svg?react";
import TypeScriptIcon from "@/icons/typescript.svg?react";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * Technology icons by key (their app/icons file names). The CMS's technologies collection offers
 * the same keys (cms/src/collections/Technologies.ts); keep them in sync.
 */
export const technologyIcons: Record<string, Icon> = {
  amazonwebservices: AmazonWebServicesIcon,
  angular: AngularIcon,
  csharp: CSharpIcon,
  css3: CSSIcon,
  docker: DockerIcon,
  git: GitIcon,
  githubactions: GithubActionsIcon,
  googlecloud: GoogleCloudIcon,
  html5: HTMLIcon,
  javascript: JavaScriptIcon,
  microsoft: MicrosoftIcon,
  microsoftazure: AzureIcon,
  mysql: MySQLIcon,
  nextdotjs: NextJSIcon,
  postgresql: PostgresIcon,
  prisma: PrismaIcon,
  pwa: ProgressiveWebAppsIcon,
  react: ReactIcon,
  redux: ReduxIcon,
  remix: RemixIcon,
  sqlite: SQLiteIcon,
  styledcomponents: StyledComponentsIcon,
  tailwindcss: TailwindIcon,
  typescript: TypeScriptIcon,
};
