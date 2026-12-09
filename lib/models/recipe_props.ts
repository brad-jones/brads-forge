import { z } from "zod";
import { Build } from "./build.ts";
import { Platform } from "./platform.ts";
import { About } from "./rattler/about.ts";
import { Requirements } from "./rattler/requirements.ts";
import { Source } from "./rattler/source.ts";
import { Test } from "./rattler/test.ts";
import { RequirementsContext } from "./requirements_context.ts";
import { FuncTest } from "./test.ts";

/**
 * Sources for a platform that is built more than once, keyed by the name of each build variant.
 */
export type VariantSources = Record<string, z.output<typeof Source>[]>;

/**
 * Sources keyed by the platform they build for.
 */
export type PlatformSources = Partial<Record<Platform, z.output<typeof Source>[] | VariantSources>>;

export type Sources = z.output<typeof Source> | z.output<typeof Source>[] | PlatformSources;

/**
 * One of several packages published for the same platform under the same name & version,
 * eg: a gnu & a musl build of a linux binary.
 *
 * Each variant is published with a build string of `<name>_h<hash>_<build number>`, which
 * is what a consumer matches on to ask for it, eg: `rustup = { version = "*", build = "musl*" }`.
 * Choosing a variant automatically is left to the solver, so a variant that only works on
 * some systems should say so with a run requirement on a virtual package (eg: `__glibc`).
 */
export const BuildVariant = z.object({
  /**
   * The platforms this variant is built for.
   *
   * If not given, then this will be inferred from the given sources, when they key a
   * platform's sources by variant. Otherwise the variant is built for every platform.
   */
  platforms: z.array(Platform).optional(),

  /**
   * Makes the solver prefer the other variants of a platform over this one, when more than
   * one of them can be installed. Higher values are preferred less.
   *
   * @see https://rattler.build/latest/reference/recipe_file/#build-section
   */
  downPrioritize: z.number().int().positive().optional(),

  /**
   * How the variant's tests are run. Defaults to `native`, which runs them on the build host.
   *
   * Use `skip` for a variant whose binaries can not run on the build host, eg: a musl build
   * that is dynamically linked against musl libc, when the host is glibc.
   */
  test: z.enum(["native", "skip"]).optional(),
});

export const RecipeProps = z.object({
  /**
   * The name of the package.
   */
  name: z.string(),

  /**
   * A human readable description of the package information
   */
  about: About.optional(),

  /**
   * A function that returns the lastest version of this package.
   * A typical source would be the git tags for a remote repo.
   */
  version: z.custom<
    () => Promise<{
      /**
       * The version string un-altered from the original upstream source.
       */
      raw: string;

      /**
       * A parsed semver string.
       *
       * This means it has succesfully been parsed by `@std/semver.parse`.
       * But not all packages follow the convention so we can not rely on
       * this to always be available.
       */
      semver?: string;
    }>
  >(),

  /**
   * The source items to be downloaded and used for the build.
   */
  sources: z.custom<(tag: string, semver?: string) => Sources | Promise<Sources>>(),

  /**
   * A list of platforms that this recipe supports.
   *
   * If not given, then this will be inferred from the given sources.
   * If those are not mapped to a platform then the recipe will build
   * for any target platform.
   */
  platforms: z.array(Platform).optional(),

  /**
   * Build variants of this package, keyed by name.
   *
   * A platform that has variants is built once per variant instead of once without one.
   * A name ends up in the package's build string, so it is limited to lowercase letters
   * & digits.
   */
  variants: z.record(z.string().regex(/^[a-z0-9]+$/), BuildVariant).optional(),

  /**
   * Describes how the package should be built.
   */
  build: Build,

  /**
   * Tests to run after packaging.
   */
  tests: z.union([FuncTest, z.array(Test)]).optional(),

  /**
   * The package dependencies.
   *
   * Can either be a static `Requirements` object (applied as-is to every
   * generated platform), or a function that receives a `RequirementsContext`
   * and returns a `Requirements` object — useful for declaring dependencies
   * that only apply on certain platforms (eg: unix-only).
   */
  requirements: z.union([
    Requirements,
    z.custom<
      (ctx: z.output<typeof RequirementsContext>) =>
        | z.output<typeof Requirements>
        | Promise<z.output<typeof Requirements>>
    >(),
  ]).optional(),

  /**
   * An set of arbitrary values that are included in the package manifest
   */
  extra: z.record(z.string(), z.string()).optional(),
});
