/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import Page from "../app/page";

jest.mock("@/app/platform/builder-with-pages", () => ({
  BuilderWithPages: () => <div data-testid="builder-with-pages" />,
}));

it("renders the designer with the sample page on the home route", async () => {
  render(<Page />);
  const mainPage = await screen.findByTestId("main-page");
  expect(mainPage).toBeInTheDocument();
  expect(screen.getByTestId("builder-with-pages")).toBeInTheDocument();
});
